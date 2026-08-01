import { useAuth } from '../../contexts/AuthContext';
import { FaSignOutAlt, FaExternalLinkAlt, FaBars } from 'react-icons/fa';
import dayjs from 'dayjs';

interface TopNavProps {
  onMenuClick: () => void;
}

const TopNav = ({ onMenuClick }: TopNavProps) => {
  const { user, logout } = useAuth();
  
  const spreadsheetId = import.meta.env.VITE_SPREADSHEET_ID;

  return (
    <div className="bg-white h-16 border-b border-gray-100 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 sticky top-0">
      <div className="flex items-center space-x-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden text-gray-500 hover:text-srm-primary transition-colors"
        >
          <FaBars size={20} />
        </button>
        <div className="text-sm font-medium text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 hidden sm:block">
          {dayjs().format('MMMM D, YYYY')}
        </div>
      </div>
        
      <div className="flex items-center space-x-4 sm:space-x-6 text-srm-darkGrey">
        {user?.role === 'ADMIN' && spreadsheetId && (
          <a 
            href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`}
            target="_blank" 
            rel="noopener noreferrer"
            className="hidden sm:flex items-center space-x-2 text-sm font-medium text-srm-primary hover:text-blue-800 transition-colors bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100"
          >
            <FaExternalLinkAlt size={12} />
            <span>Go to Sheets</span>
          </a>
        )}

        <div className="hidden sm:block w-px h-6 bg-gray-300"></div>

        <button 
          onClick={() => logout()}
          className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors cursor-pointer"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default TopNav;
