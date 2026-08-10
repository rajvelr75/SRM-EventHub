import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import dayjs from 'dayjs';
import { FaSpinner, FaRegClock } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';

const Dashboard = () => {
  const [selectedCollege, setSelectedCollege] = useState<string>('All');

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/events');
      return res.data.data;
    }
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <FaSpinner className="animate-spin text-4xl text-[#0d47a1]" />
      </div>
    );
  }

  const rawEvents = events || [];

  const collegeMap: Record<string, number> = {};
  rawEvents.forEach((e: any) => {
    const col = e.college || 'Other';
    collegeMap[col] = (collegeMap[col] || 0) + 1;
  });

  const collegeData = Object.keys(collegeMap).map(key => ({
    name: key,
    count: collegeMap[key]
  })).sort((a, b) => b.count - a.count);

  // Extract unique colleges sorted by highest number of events
  const allColleges = collegeData.map(c => c.name);

  // Filter events based on selected college
  const eList = selectedCollege === 'All'
    ? rawEvents
    : rawEvents.filter((e: any) => (e.college || 'Other') === selectedCollege);

  // Parse dates correctly
  const parsedEvents = eList.map((e: any) => {
    let startDateStr = e.date ? e.date.split(' - ')[0].trim() : '';
    if (startDateStr.includes(' to ')) {
      startDateStr = startDateStr.split(' to ')[0].trim();
    }

    let parsedDate = new Date(startDateStr);

    // Check if DD/MM/YYYY
    const parts = startDateStr.split(/[\/\-]/);
    if (parts.length >= 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // 0-indexed for JS Date
      const year = parseInt(parts[2], 10);
      parsedDate = new Date(year, month, day);
    }

    return { ...e, parsedDate };
  }).filter((e: any) => !isNaN(e.parsedDate.getTime()));

  // Calculate statistics
  const total = eList.length;
  const completed = eList.filter((e: any) => e.status === 'Completed').length;
  const cancelled = eList.filter((e: any) => e.status === 'Cancelled').length;



  const StatCard = ({ title, value, colorClass }: any) => (
    <div className={clsx(
      "bg-white p-5 rounded-lg shadow-sm border border-gray-200 border-t-4",
      colorClass
    )}>
      <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">{title}</p>
      <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
    </div>
  );

  // Upcoming Events
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = parsedEvents
    .filter((e: any) => e.parsedDate >= today)
    .sort((a: any, b: any) => a.parsedDate.getTime() - b.parsedDate.getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
        <div>
          <select
            value={selectedCollege}
            onChange={(e) => setSelectedCollege(e.target.value)}
            className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#0d47a1] focus:border-[#0d47a1] block w-full p-2.5 bg-white shadow-sm outline-none transition-colors"
          >
            <option value="All">All Colleges</option>
            {allColleges.map((college) => (
              <option key={college as string} value={college as string}>
                {college as string}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
        <p className="text-sm text-amber-800">
          <strong className="font-bold">Internal Use Only:</strong> The information provided on this portal is intended solely for internal communication within SRMIST. Event details are subject to change and should not be externally shared or published without prior authorization.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Events" value={total} colorClass="border-t-[#0d47a1]" />
        <StatCard title="Completed (Updated in Website)" value={completed} colorClass="border-t-blue-400" />
        <StatCard title="Cancelled" value={cancelled} colorClass="border-t-red-500" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 min-h-[300px]">
            <h2 className="text-gray-900 font-bold text-base mb-6">Events per College</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={collegeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E8E8" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" fill="#0d47a1" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Events */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col max-h-[600px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-gray-900 font-bold text-base">Upcoming Events</h2>
            <a href="/events" className="text-[#0d47a1] text-sm hover:underline font-medium">View All</a>
          </div>

          <div className="p-4 overflow-y-auto space-y-3">
            {upcomingEvents.length === 0 ? (
              <div className="text-center text-gray-500 py-10 flex flex-col items-center">
                <FaRegClock className="text-3xl mb-3 opacity-30" />
                <p>No upcoming events.</p>
              </div>
            ) : (
              upcomingEvents.map((event: any) => (
                <div key={event.id} className="flex bg-gray-50/80 rounded-lg p-3 border border-gray-100 hover:bg-gray-100 transition-colors">
                  {/* Date Block */}
                  <div className="flex flex-col items-center justify-center bg-blue-50 text-[#0d47a1] rounded-lg w-14 h-14 shrink-0 mr-4 border border-blue-100">
                    <span className="text-lg font-bold leading-tight">{dayjs(event.parsedDate).format('DD')}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">{dayjs(event.parsedDate).format('MMM')}</span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h3 className="text-sm font-bold text-gray-900 truncate" title={event.name}>{event.name}</h3>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                      {event.department} • {event.college}
                    </p>

                    <div className="flex gap-2 mt-2 items-center">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${event.status === 'Planned' ? 'bg-blue-100 text-blue-800' :
                          event.status === 'Happening' ? 'bg-green-100 text-green-800' :
                            event.status === 'Completed' ? 'bg-indigo-100 text-indigo-800' :
                              event.status === 'Postponed' ? 'bg-orange-100 text-orange-800' :
                                event.status === 'Event Series' ? 'bg-purple-100 text-purple-800' :
                                  'bg-red-100 text-red-800'
                        }`}>
                        {event.status}
                      </span>
                      {event.link && (
                        <a
                          href={event.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          Open Event Page
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
