import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaTimes, FaCalendarAlt, FaTable, FaFileImport, FaHome, FaUsers, FaKey, FaPlusCircle, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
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
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FaHome />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Events List', path: '/events', icon: <FaTable />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Add Event', path: '/add-event', icon: <FaPlusCircle />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
    { name: 'Events Calendar', path: '/calendar', icon: <FaCalendarAlt />, roles: ['ADMIN', 'VIEWER', 'SuperAdmin'] },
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
        "fixed inset-y-0 left-0 z-50 bg-[#0d47a1] h-screen flex flex-col shadow-xl text-white transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto",
        isOpen ? "translate-x-0" : "-translate-x-full",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <div className={clsx("p-6 border-b border-white/10 relative flex items-center", isCollapsed ? "justify-center px-4" : "justify-between")}>
          <button
            className="absolute top-4 right-4 lg:hidden text-white/70 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <FaTimes size={20} />
          </button>
          {!isCollapsed && (
            <div>
              <h2 className="text-2xl font-bold tracking-wide">SRMIST</h2>
              <p className="text-[10px] text-white/80 font-semibold uppercase mt-1 tracking-widest">Event Tracker</p>
            </div>
          )}
          <button 
            className="hidden lg:flex items-center justify-center text-white/70 hover:text-white p-1 cursor-pointer transition-colors"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <FaChevronRight size={16} /> : <FaChevronLeft size={16} />}
          </button>
        </div>

        <nav className={clsx("flex-1 py-6 space-y-2 overflow-y-auto", isCollapsed ? "px-2" : "px-4")}>
          {navItems.map((item) => {
            if (!user || !item.roles.includes(user.role)) return null;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                title={isCollapsed ? item.name : undefined}
                className={({ isActive }) => clsx(
                  'flex items-center rounded-xl transition-all font-medium text-sm',
                  isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3',
                  isActive
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-white/80 hover:bg-white/5 hover:text-white'
                )}
              >
                <span className="text-lg">{item.icon}</span>
                {!isCollapsed && <span className="font-medium text-sm">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className={clsx("p-4 border-t border-white/10", isCollapsed ? "px-2" : "")}>
          <div className={clsx("bg-black/10 rounded-lg text-sm flex flex-col justify-between h-full", isCollapsed ? "p-2 items-center" : "p-3")}>
            {!isCollapsed ? (
              <div>
                <p className="text-white/70">Logged in as</p>
                <p className="font-semibold text-lg truncate" title={user?.fullName}>{user?.fullName}</p>
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center text-white font-bold text-sm" title={user?.fullName}>
                {user?.fullName?.charAt(0) || 'U'}
              </div>
            )}
            
            {user?.role === 'SuperAdmin' && !isCollapsed && (
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="mt-3 w-full flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white py-1.5 rounded-md transition-colors text-xs font-medium"
              >
                <FaKey />
                <span>Change Password</span>
              </button>
            )}
            {user?.role === 'SuperAdmin' && isCollapsed && (
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="mt-3 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors"
                title="Change Password"
              >
                <FaKey size={14} />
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
