import React from 'react';
import { InputError } from './InputError';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string;
  name: string;
  errors?: string[] | string | null;
  isTextArea?: boolean;
  rows?: number;
  helpText?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  errors,
  required,
  isTextArea = false,
  rows = 3,
  helpText,
  className = '',
  ...props
}) => {
  const hasError = !!errors && (Array.isArray(errors) ? errors.length > 0 : !!errors);

  return (
    <div className="form-group">
      <label htmlFor={name} className={`form-label ${required ? 'required' : ''}`}>
        {label}
      </label>

      {isTextArea ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          className={`form-textarea ${hasError ? 'has-error' : ''} ${className}`}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={name}
          name={name}
          className={`form-input ${hasError ? 'has-error' : ''} ${className}`}
          {...props}
        />
      )}

      {helpText && !hasError && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {helpText}
        </div>
      )}

      <InputError errors={errors} />
    </div>
  );
};
