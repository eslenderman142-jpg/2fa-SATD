import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helper?: string;
}

export function Textarea({
  label,
  error,
  helper,
  id,
  className = '',
  ...rest
}: TextareaProps) {
  const textareaId = id ?? `textarea-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <div className="field">
      <label className="field-label" htmlFor={textareaId}>
        {label}
      </label>
      <textarea
        id={textareaId}
        className={`field-control ${error ? 'field-error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error && <span className="field-error-text">{error}</span>}
      {!error && helper && <span className="field-helper-text">{helper}</span>}
    </div>
  );
}
