import React from 'react';
import { AlertCircle } from 'lucide-react';

interface InputErrorProps {
  errors?: string[] | string | null;
}

export const InputError: React.FC<InputErrorProps> = ({ errors }) => {
  if (!errors) return null;
  const list = Array.isArray(errors) ? errors : [errors];
  if (list.length === 0) return null;

  return (
    <div className="field-error">
      <AlertCircle size={14} style={{ flexShrink: 0 }} />
      <span>{list.join(', ')}</span>
    </div>
  );
};
