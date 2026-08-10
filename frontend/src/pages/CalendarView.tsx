import { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import api from '../api/axios';
import { FaSpinner, FaCalendarDay, FaChalkboardTeacher } from 'react-icons/fa';

const CalendarView = () => {
  const [date, setDate] = useState<Date>(new Date());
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
        <FaSpinner className="animate-spin text-4xl text-srm-primary" />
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

  const allColleges = collegeData.map(c => c.name);

  const eList = selectedCollege === 'All'
    ? rawEvents
    : rawEvents.filter((e: any) => (e.college || 'Other') === selectedCollege);

  // Parse dates correctly based on the exact same logic used in Events.tsx filterFn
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

  // Find events for the currently selected date
  const selectedDateEvents = parsedEvents.filter((e: any) =>
    e.parsedDate.getDate() === date.getDate() &&
    e.parsedDate.getMonth() === date.getMonth() &&
    e.parsedDate.getFullYear() === date.getFullYear()
  );

  // Custom tile content to show dots for days with events
  const tileContent = ({ date: tileDate, view }: any) => {
    if (view === 'month') {
      const dayEvents = parsedEvents.filter((e: any) =>
        e.parsedDate.getDate() === tileDate.getDate() &&
        e.parsedDate.getMonth() === tileDate.getMonth() &&
        e.parsedDate.getFullYear() === tileDate.getFullYear()
      );

      if (dayEvents.length > 0) {
        return (
          <div className="flex justify-center mt-1 space-x-1">
            {dayEvents.slice(0, 3).map((_: any, i: number) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-srm-primary"></div>
            ))}
            {dayEvents.length > 3 && (
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
            )}
          </div>
        );
      }
    }
    return null;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto">
      {/* Calendar Section */}
      <div className="flex-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
        <h1 className="text-xl font-bold text-gray-800 mb-6">Event Calendar</h1>
        <div className="flex justify-center">
          <style>{`
            .react-calendar {
              width: 100%;
              max-width: 500px;
              border: none;
              font-family: inherit;
            }
            .react-calendar__navigation button {
              color: #0C4DA2;
              min-width: 44px;
              background: none;
              font-size: 16px;
              margin-top: 8px;
            }
            .react-calendar__navigation button:enabled:hover,
            .react-calendar__navigation button:enabled:focus {
              background-color: #f3f4f6;
              border-radius: 8px;
            }
            .react-calendar__month-view__weekdays {
              font-weight: 600;
              text-transform: uppercase;
              font-size: 0.75em;
              color: #6b7280;
            }
            .react-calendar__tile {
              padding: 1em 0.5em;
              border-radius: 8px;
            }
            .react-calendar__tile:enabled:hover,
            .react-calendar__tile:enabled:focus {
              background-color: #f3f4f6;
            }
            .react-calendar__tile--now {
              background: #fffbeb;
              color: #d97706;
              font-weight: bold;
            }
            .react-calendar__tile--now:enabled:hover,
            .react-calendar__tile--now:enabled:focus {
              background: #fef3c7;
            }
            .react-calendar__tile--active {
              background: #0C4DA2 !important;
              color: white !important;
            }
            .react-calendar__tile--active .bg-srm-primary {
              background: #FDB813;
            }
          `}</style>
          <Calendar
            onChange={(val) => setDate(val as Date)}
            value={date}
            tileContent={tileContent}
            className="rounded-lg shadow-sm p-4 border border-gray-100"
          />
        </div>
      </div>

      {/* Events List Section */}
      <div className="w-full lg:w-96 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col max-h-[calc(100vh-120px)]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center space-x-2">
            <FaCalendarDay className="text-srm-primary" />
            <span>{dayjs(date).format('MMMM D, YYYY')}</span>
          </h2>
          <div className="flex items-center space-x-3">
            <select
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="text-xs border border-gray-300 rounded-md px-2 py-1 text-gray-700 focus:outline-none focus:border-srm-primary"
            >
              <option value="All">All Colleges</option>
              {allColleges.map((college) => (
                <option key={college} value={college}>
                  {college}
                </option>
              ))}
            </select>
            <span className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1 rounded-full shadow-sm border border-gray-200 whitespace-nowrap">
              Total: {selectedDateEvents.length}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {selectedDateEvents.length === 0 ? (
            <div className="text-center text-gray-500 py-10">
              <p>No events planned for this date.</p>
            </div>
          ) : (
            selectedDateEvents.map((event: any) => (
              <div key={event.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-800 text-base">{event.name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                      event.status === 'Planned' ? 'bg-blue-100 text-blue-700' :
                      event.status === 'Happening' ? 'bg-emerald-100 text-emerald-700' :
                      event.status === 'Completed' ? 'bg-indigo-100 text-indigo-700' :
                      event.status === 'Postponed' ? 'bg-orange-100 text-orange-700' :
                      event.status === 'Event Series' ? 'bg-purple-100 text-purple-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                    {event.status}
                  </span>
                </div>

                <div className="space-y-2 mt-3 text-xs text-gray-600">
                  <div className="flex items-start space-x-2">
                    <span><strong className="font-medium text-gray-700">{event.college}</strong> - {event.department}</span>
                  </div>

                  {event.doneBy && (
                    <div className="flex items-center space-x-2">
                      <FaChalkboardTeacher className="text-gray-400 shrink-0" />
                      <span>Coordinator: {event.doneBy}</span>
                    </div>
                  )}

                  {event.link && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <a
                        href={event.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-srm-primary font-medium hover:underline flex items-center space-x-1"
                      >
                        <span>Open Event Page</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
