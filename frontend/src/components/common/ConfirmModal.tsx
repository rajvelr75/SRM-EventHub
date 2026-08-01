import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import clsx from 'clsx';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

const ConfirmModal = ({ 
  isOpen, 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel', 
  onConfirm, 
  onCancel,
  isDestructive = true
}: ConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-up relative">
        <div className="p-6">
          <div className="flex items-start space-x-4">
            <div className={clsx(
              "p-3 rounded-full shrink-0",
              isDestructive ? "bg-red-100 text-red-600" : "bg-blue-100 text-[#0d47a1]"
            )}>
              <FaExclamationTriangle className="text-xl" />
            </div>
            <div className="flex-1 pt-1">
              <h2 className="text-lg font-bold text-gray-900 mb-2">{title}</h2>
              <p className="text-gray-600 text-sm leading-relaxed">{message}</p>
            </div>
            <button 
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end space-x-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            className={clsx(
              "px-4 py-2 text-white rounded-lg text-sm font-medium transition-colors",
              isDestructive ? "bg-red-600 hover:bg-red-700" : "bg-[#0d47a1] hover:bg-blue-800"
            )}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
