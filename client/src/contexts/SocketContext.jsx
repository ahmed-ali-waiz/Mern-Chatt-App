import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { accessToken } = useAuthStore();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (accessToken) {
      const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace('/api', '');
      const newSocket = io(socketUrl, {
        auth: {
          token: accessToken,
        },
        transports: ['websocket', 'polling'],
      });

      newSocket.on('connect_error', (err) => {
        console.error('Socket connection error:', err?.message || err);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [accessToken]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};


