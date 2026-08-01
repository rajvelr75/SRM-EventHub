import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FaCloudUploadAlt, FaFileExcel, FaSpinner, FaCheckCircle, FaTimes } from 'react-icons/fa';
import api from '../api/axios';

const ImportWizard = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [importSuccess, setImportSuccess] = useState(false);

  const removeEvent = (tempId: string) => {
    setPreviewData(prev => prev.filter(row => row.tempId !== tempId));
  };

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/import/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setPreviewData(res.data.data);
    } catch (error) {
      console.error('Upload failed', error);
      alert('Failed to process Excel file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      const res = await api.post('/import/confirm', { events: previewData });
      if (res.data.success) {
        setImportSuccess(true);
      }
    } catch (error) {
      console.error('Confirm failed', error);
      alert('Failed to import data.');
    } finally {
      setIsConfirming(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewData([]);
    setImportSuccess(false);
  };

  if (importSuccess) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center max-w-2xl mx-auto mt-10">
        <FaCheckCircle className="text-6xl text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Import Successful!</h2>
        <p className="text-gray-500 mb-8">The events have been successfully synchronized with the Master Google Sheet.</p>
        <button 
          onClick={reset}
          className="bg-srm-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors"
        >
          Import Another File
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Import Events</h1>

      {previewData.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div 
            {...getRootProps()} 
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-srm-primary bg-srm-bgBlue/30' : 'border-gray-300 hover:border-srm-primary hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <FaCloudUploadAlt className="text-5xl text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-1">
              {isDragActive ? 'Drop the Excel file here' : 'Drag & drop an Excel file here'}
            </p>
            <p className="text-sm text-gray-500 mb-4">or click to browse from your computer (.xlsx, .xls)</p>
          </div>

          {file && (
            <div className="mt-6 flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center space-x-3">
                <FaFileExcel className="text-2xl text-emerald-600" />
                <div>
                  <p className="font-medium text-sm text-gray-800">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button 
                onClick={handleUpload}
                disabled={isUploading}
                className="bg-srm-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center space-x-2 disabled:opacity-70"
              >
                {isUploading ? <><FaSpinner className="animate-spin" /><span>Processing...</span></> : <span>Process File</span>}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[calc(100vh-200px)]">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Data Preview</h2>
              <p className="text-sm text-gray-500">Review events before confirming import. Duplicates and errors are highlighted.</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={reset}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirm}
                disabled={isConfirming}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center space-x-2 disabled:opacity-70"
              >
                 {isConfirming ? <FaSpinner className="animate-spin" /> : <span>Confirm Import</span>}
              </button>
            </div>
          </div>

          <div className="overflow-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white shadow-sm z-10">
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Event Name</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, i) => (
                  <tr key={i} className={`border-b border-gray-100 ${
                    row.importStatus === 'ERROR' ? 'bg-red-50/50' :
                    row.importStatus === 'DUPLICATE' ? 'bg-amber-50/50' : 'hover:bg-gray-50'
                  }`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {row.importStatus === 'NEW' && <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded font-medium">NEW</span>}
                      {row.importStatus === 'DUPLICATE' && <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded font-medium">DUPLICATE</span>}
                      {row.importStatus === 'ERROR' && <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded font-medium">ERROR</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-medium">{row.name || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.date || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.department || '-'}</td>
                    <td className="px-6 py-4 text-sm text-right">
                      <button
                        onClick={() => removeEvent(row.tempId)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-2"
                        title="Ignore this event"
                      >
                        <FaTimes />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportWizard;
