import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    const socketInstance = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
      withCredentials: true,
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    // Real-time Event Listeners
    socketInstance.on('sheet_updated', ({ sheetName }) => {
      if (sheetName === 'Events') {
        queryClient.invalidateQueries({ queryKey: ['events'] });
        toast('Google Sheet was updated directly. Data synchronized.', {
          icon: '🔄',
          style: {
            borderRadius: '10px',
            background: '#333',
            color: '#fff',
          },
        });
      }
    });

    socketInstance.on('event_added', ({ name }) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(`New event added: ${name}`);
    });

    socketInstance.on('event_updated', ({ name }) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(`Event updated: ${name}`);
    });

    socketInstance.on('event_deleted', () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(`Event successfully deleted`);
    });

    socketInstance.on('events_bulk_deleted', ({ count }) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(`${count} events successfully deleted`);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [isAuthenticated, queryClient]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
