import React, { useState, useEffect } from 'react';
import { apiClient } from '../../api/client';
import { WifiOff } from 'lucide-react';

export const NetworkBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const checkServer = async () => {
      try {
        await apiClient.get('/auth/me');
        setIsOffline(false);
      } catch (err: any) {
        if (err.message === 'Network Error' || !err.response) {
          setIsOffline(true);
        } else {
          setIsOffline(false);
        }
      }
    };

    // Initial check
    checkServer();

    const interval = setInterval(checkServer, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!isOffline) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #dc2626, #991b1b)',
        color: '#fff',
        padding: '0.6rem 1rem',
        fontSize: '0.85rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.6rem',
        fontWeight: 600,
        boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
        zIndex: 100,
      }}
    >
      <WifiOff size={18} />
      <span>Cannot connect to backend REST API. Please ensure the Laravel server is running at http://localhost:8000.</span>
    </div>
  );
};
