import { useState } from 'react';
import { FaTimes, FaSpinner, FaPlusCircle, FaTag, FaUniversity, FaBuilding, FaCalendarAlt, FaLink, FaChalkboardTeacher } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { COORDINATORS } from '../../constants/coordinators';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
      />
      
      {/* Modal */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg text-srm-primary">
              <FaPlusCircle className="text-lg" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Add New Event</h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full p-2 transition-colors"
          >
            <FaTimes />
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
          
          {/* Event Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Event Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FaTag />
              </div>
              <input 
                type="text" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                placeholder="E.g. Tech Symposium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* College */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">College</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <FaUniversity />
                </div>
                <input 
                  type="text" 
                  value={formData.college} 
                  onChange={e => setFormData({...formData, college: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                  placeholder="E.g. E&T"
                />
              </div>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Department</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <FaBuilding />
                </div>
                <input 
                  type="text" 
                  value={formData.department} 
                  onChange={e => setFormData({...formData, department: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                  placeholder="E.g. Computer Science"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date / Duration</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <FaCalendarAlt />
                </div>
                <input 
                  type="text" 
                  value={formData.date} 
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                  placeholder="DD/MM/YYYY"
                />
              </div>
            </div>
            
            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all cursor-pointer"
              >
                <option value="Planned">Planned</option>
                <option value="Happening">Happening</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Postponed">Postponed</option>
                <option value="Event Series">Event Series</option>
              </select>
            </div>
          </div>

          {/* Link */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Event Link</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FaLink />
              </div>
              <input 
                type="text" 
                value={formData.link} 
                onChange={e => {
                  const val = e.target.value;
                  setFormData({
                    ...formData, 
                    link: val,
                    status: val.trim() !== '' ? 'Completed' : formData.status
                  });
                }}
                placeholder="https://..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Coordinator - Conditional */}
          {formData.link && formData.link.trim() !== '' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              className="overflow-hidden"
            >
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-1">Done by (Coordinator)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <FaChalkboardTeacher />
                </div>
                <select 
                  value={formData.doneBy}
                  onChange={e => setFormData({...formData, doneBy: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all cursor-pointer"
                >
                  <option value="">Select Coordinator...</option>
                  {COORDINATORS.map((coordinator) => (
                    <option key={coordinator} value={coordinator}>
                      {coordinator}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-gray-50/50 flex justify-end space-x-3">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              onAdd(formData);
              setFormData({ name: '', college: '', department: '', date: '', link: '', status: 'Planned', doneBy: '' }); // reset on add
            }}
            disabled={isAdding || !formData.name || !formData.college || !formData.department}
            className="px-6 py-2.5 bg-srm-primary text-white rounded-xl text-sm font-semibold flex items-center space-x-2 hover:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {isAdding ? <FaSpinner className="animate-spin" /> : <span>Add Event</span>}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddEventModal;
