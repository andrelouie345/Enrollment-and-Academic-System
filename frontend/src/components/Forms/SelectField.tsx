import React from 'react';
import { InputError } from './InputError';

interface Option {
  value: string | number;
  label: string;
}

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: Option[];
  errors?: string[] | string | null;
  placeholder?: string;
  helpText?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  name,
  options,
  errors,
  placeholder = 'Select an option...',
  helpText,
  required,
  className = '',
  ...props
}) => {
  const hasError = !!errors && (Array.isArray(errors) ? errors.length > 0 : !!errors);

  return (
    <div className="form-group">
      <label htmlFor={name} className={`form-label ${required ? 'required' : ''}`}>
        {label}
      </label>

      <select
        id={name}
        name={name}
        className={`form-select ${hasError ? 'has-error' : ''} ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {helpText && !hasError && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {helpText}
        </div>
      )}

      <InputError errors={errors} />
    </div>
  );
};
