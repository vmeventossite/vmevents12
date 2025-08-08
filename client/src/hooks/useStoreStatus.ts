
import { useState, useEffect } from 'react';

export const useStoreStatus = () => {
  const [isOpen, setIsOpen] = useState(false);

  const checkIfStoreIsOpen = () => {
    // Store is always open for demonstration purposes
    return true;
    
    // Original hours: 18:00 to 05:00
    // const now = new Date();
    // const hour = now.getHours();
    // return hour >= 18 || hour < 5;
  };

  useEffect(() => {
    const updateStoreStatus = () => {
      setIsOpen(checkIfStoreIsOpen());
    };

    // Initial check
    updateStoreStatus();

    // Update every minute
    const interval = setInterval(updateStoreStatus, 60000);

    return () => clearInterval(interval);
  }, []);

  return { isOpen };
};
