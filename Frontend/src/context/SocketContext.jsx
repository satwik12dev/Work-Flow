import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { tokenStorage } from '../api/client';
import { notificationApi } from '../api/services';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated, activeOrgId } = useAuth();
  const toast = useToast();
  const socketRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] = useState(null);

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated || !activeOrgId) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await notificationApi.unreadCount();
      setUnreadCount(res.data?.data?.unreadCount || 0);
    } catch {
      // ignore
    }
  }, [isAuthenticated, activeOrgId]);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = tokenStorage.getAccessToken();
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      if (activeOrgId) {
        socket.emit('join:organization', activeOrgId);
      }
    });

    socket.on('notification:new', (notification) => {
      setLatestNotification(notification);
      setUnreadCount((c) => c + 1);
      toast.info(`${notification.title}: ${notification.message}`);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, activeOrgId, toast]);

  return (
    <SocketContext.Provider
      value={{
        unreadCount,
        setUnreadCount,
        latestNotification,
        refreshUnreadCount: fetchUnreadCount,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
};
