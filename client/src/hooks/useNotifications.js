import { useEffect, useRef } from 'react';

export const useNotifications = () => {
  const permissionRef = useRef(null);

  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission().then((permission) => {
        permissionRef.current = permission;
      });
    }
  }, []);

  const showNotification = (title, options = {}) => {
    if (permissionRef.current === 'granted') {
      new Notification(title, {
        icon: '/vite.svg',
        badge: '/vite.svg',
        ...options,
      });
    }
  };

  return { showNotification };
};


