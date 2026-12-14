import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: number;
  message?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 28, message = 'Loading...' }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1rem',
        color: 'var(--text-secondary)',
        gap: '0.75rem',
      }}
    >
      <Loader2 size={size} className="animate-spin" color="#3b82f6" />
      {message && <span style={{ fontSize: '0.875rem' }}>{message}</span>}
    </div>
  );
};
