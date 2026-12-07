import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaSpinner, FaTag, FaUniversity, FaBuilding, FaCalendarAlt, FaLink, FaChalkboardTeacher } from 'react-icons/fa';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { COORDINATORS } from '../constants/coordinators';

const AddEventPage = () => {
  const [formData, setFormData] = useState<any>({
    name: '',
    college: '',
    department: '',
    startDate: '',
    endDate: '',
    link: '',
    status: 'Planned',
    doneBy: ''
  });

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: events } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/events');
      return res.data.data;
    }
  });

  const rawEvents = events || [];
  const allColleges = Array.from(new Set(rawEvents.map((e: any) => e.college).filter(Boolean)));
  
  // Find departments for selected college
  const availableDepartments = Array.from(
    new Set(
      rawEvents
        .filter((e: any) => !formData.college || e.college === formData.college)
        .map((e: any) => e.department)
        .filter(Boolean)
    )
  );

  const createMutation = useMutation({
    mutationFn: async (newEvent: any) => {
      const res = await api.post('/events', newEvent);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event added successfully!');
      navigate('/events');
    },
    onError: () => {
      toast.error('Failed to add event');
    }
  });

  const handleSubmit = () => {
    let finalDate = '';
    if (formData.startDate) {
      const startStr = dayjs(formData.startDate).format('DD/MM/YYYY');
      finalDate = startStr;
      if (formData.endDate) {
         const endStr = dayjs(formData.endDate).format('DD/MM/YYYY');
         finalDate = `${startStr} - ${endStr}`;
      }
    }

    const payload = {
      ...formData,
      date: finalDate
    };
    
    delete payload.startDate;
    delete payload.endDate;

    createMutation.mutate(payload);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
       <div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Event</h1>
        <p className="text-sm text-gray-500 mt-1">Fill out the details below to add a new event to the tracker.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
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
                list="collegesList"
                value={formData.college} 
                onChange={e => setFormData({...formData, college: e.target.value})}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                placeholder="E.g. E&T"
              />
              <datalist id="collegesList">
                {allColleges.map((col: any) => (
                  <option key={col} value={col} />
                ))}
              </datalist>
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
                list="departmentsList"
                value={formData.department} 
                onChange={e => setFormData({...formData, department: e.target.value})}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all"
                placeholder="E.g. Computer Science"
              />
              <datalist id="departmentsList">
                {availableDepartments.map((dept: any) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Start Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FaCalendarAlt />
              </div>
              <input 
                type="date" 
                value={formData.startDate} 
                onChange={e => setFormData({...formData, startDate: e.target.value})}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all cursor-pointer"
              />
            </div>
          </div>
          
          {/* End Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Date (Optional)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <FaCalendarAlt />
              </div>
              <input 
                type="date" 
                value={formData.endDate} 
                onChange={e => setFormData({...formData, endDate: e.target.value})}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-srm-primary focus:ring-2 focus:ring-srm-primary/20 outline-none transition-all cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Link */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Event Link (Optional)</label>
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
            </select>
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
        
        {/* Footer */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-100 mt-6">
          <button 
            onClick={() => navigate('/events')}
            className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={createMutation.isPending || !formData.name || !formData.college || !formData.department || !formData.startDate}
            className="px-6 py-2.5 bg-srm-primary text-white rounded-xl text-sm font-semibold flex items-center space-x-2 hover:bg-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {createMutation.isPending ? <FaSpinner className="animate-spin" /> : <span>Add Event</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEventPage;
