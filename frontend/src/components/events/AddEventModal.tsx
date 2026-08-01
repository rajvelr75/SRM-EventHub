import { useState } from 'react';
import { FaTimes, FaSpinner } from 'react-icons/fa';

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newEvent: any) => void;
  isAdding: boolean;
}

const AddEventModal = ({ isOpen, onClose, onAdd, isAdding }: AddEventModalProps) => {
  const [formData, setFormData] = useState<any>({
    name: '',
    college: '',
    department: '',
    date: '',
    link: '',
    status: 'Planned',
    doneBy: ''
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-800">Add New Event</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <FaTimes />
          </button>
        </div>
        
        <div className="p-4 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Event Name</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none"
              placeholder="E.g. Tech Symposium"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">College</label>
              <input 
                type="text" 
                value={formData.college} 
                onChange={e => setFormData({...formData, college: e.target.value})}
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none"
                placeholder="E.g. E&T"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
              <input 
                type="text" 
                value={formData.department} 
                onChange={e => setFormData({...formData, department: e.target.value})}
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none"
                placeholder="E.g. Computer Science"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
            <input 
              type="text" 
              value={formData.date} 
              onChange={e => setFormData({...formData, date: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none"
              placeholder="DD/MM/YYYY"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none bg-white"
              >
                <option value="Planned">Planned</option>
                <option value="Happening">Happening</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Link</label>
            <input 
              type="text" 
              value={formData.link} 
              onChange={e => setFormData({...formData, link: e.target.value})}
              placeholder="https://..."
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none"
            />
          </div>

          {formData.link && formData.link.trim() !== '' && (
            <div className="animate-fade-in">
              <label className="block text-xs font-medium text-gray-600 mb-1">Done by</label>
              <select 
                value={formData.doneBy}
                onChange={e => setFormData({...formData, doneBy: e.target.value})}
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:border-srm-primary outline-none bg-white"
              >
                <option value="">Select Coordinator...</option>
                <option value="Rahul">Rahul</option>
                <option value="Dinesh">Dinesh</option>
                <option value="Rajvel">Rajvel</option>
              </select>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end space-x-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              onAdd(formData);
              setFormData({ name: '', college: '', department: '', date: '', link: '', status: 'Planned', doneBy: '' }); // reset on add
            }}
            disabled={isAdding || !formData.name || !formData.college || !formData.department}
            className="px-4 py-2 bg-srm-primary text-white rounded-lg text-sm font-medium flex items-center space-x-2 hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {isAdding ? <FaSpinner className="animate-spin" /> : <span>Add Event</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEventModal;
