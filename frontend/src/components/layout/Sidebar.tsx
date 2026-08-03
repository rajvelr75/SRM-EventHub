import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaTimes, FaCalendarAlt, FaTable, FaFileImport, FaHome, FaUsers, FaKey } from 'react-icons/fa';
import clsx from 'clsx';
import { useState } from 'react';
import SuperAdminResetPasswordModal from '../users/SuperAdminResetPasswordModal';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const { user } = useAuth();
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FaHome />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Events Table', path: '/events', icon: <FaTable />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Calendar', path: '/calendar', icon: <FaCalendarAlt />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Import Events', path: '/import', icon: <FaFileImport />, roles: ['ADMIN', 'SuperAdmin'] },
    { name: 'Manage Users', path: '/users', icon: <FaUsers />, roles: ['SuperAdmin'] },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={clsx(
        "fixed inset-y-0 left-0 z-50 w-64 bg-[#0d47a1] h-screen flex flex-col shadow-xl text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 text-left border-b border-white/10 relative">
          <button 
            className="absolute top-4 right-4 lg:hidden text-white/70 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <FaTimes size={20} />
          </button>
          <h2 className="text-2xl font-bold tracking-wide">SRMIST</h2>
          <p className="text-[10px] text-white/80 font-semibold uppercase mt-1 tracking-widest">Event Tracker</p>
        </div>

      <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          if (!user || !item.roles.includes(user.role)) return null;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => clsx(
                'flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-medium text-sm',
                isActive 
                  ? 'bg-blue-700 text-white shadow-sm' 
                  : 'text-white/80 hover:bg-white/5 hover:text-white'
              )}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-black/10 rounded-lg p-3 text-sm flex flex-col justify-between h-full">
          <div>
            <p className="text-white/70">Logged in as</p>
            <p className="font-semibold text-lg">{user?.fullName}</p>
          </div>
          {user?.role === 'SuperAdmin' && (
            <button
              onClick={() => setIsResetModalOpen(true)}
              className="mt-3 w-full flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white py-1.5 rounded-md transition-colors text-xs font-medium"
            >
              <FaKey />
              <span>Change Password</span>
            </button>
          )}
        </div>
      </div>
      </div>

      <SuperAdminResetPasswordModal 
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
      />
    </>
  );
};

export default Sidebar;
