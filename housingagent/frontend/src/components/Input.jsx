import React from 'react';

function Input({ 
  label,
  error,
  className = '',
  ...props 
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-4 py-3
          bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl
          text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500
          transition-all duration-200
          focus:bg-white dark:focus:bg-gray-900 focus:border-primary focus:ring-0
          hover:border-gray-300 dark:hover:border-gray-600
          disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed
          ${error ? 'border-error focus:border-error' : ''}
        `}
        {...props}
      />
      {error && (
        <p className="text-xs text-error mt-1.5 ml-1">{error}</p>
      )}
    </div>
  );
}

function Textarea({ 
  label,
  error,
  className = '',
  rows = 4,
  ...props 
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className={`
          w-full px-4 py-3
          bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl
          text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500
          transition-all duration-200
          focus:bg-white dark:focus:bg-gray-900 focus:border-primary focus:ring-0
          hover:border-gray-300 dark:hover:border-gray-600
          disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed
          resize-none
          ${error ? 'border-error focus:border-error' : ''}
        `}
        {...props}
      />
      {error && (
        <p className="text-xs text-error mt-1.5 ml-1">{error}</p>
      )}
    </div>
  );
}

function Select({ 
  label,
  error,
  options = [],
  className = '',
  placeholder,
  ...props 
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label}
        </label>
      )}
      <select
        className={`
          w-full px-4 py-3
          bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl
          text-gray-800 dark:text-gray-100
          transition-all duration-200
          focus:bg-white dark:focus:bg-gray-900 focus:border-primary focus:ring-0
          hover:border-gray-300 dark:hover:border-gray-600
          disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed
          appearance-none cursor-pointer
          ${error ? 'border-error focus:border-error' : ''}
        `}
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
          backgroundPosition: 'right 12px center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '20px',
          paddingRight: '40px'
        }}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-error mt-1.5 ml-1">{error}</p>
      )}
    </div>
  );
}

function Checkbox({ 
  label,
  className = '',
  ...props 
}) {
  return (
    <label className={`flex items-center gap-3 cursor-pointer group ${className}`}>
      <input
        type="checkbox"
        className={`
          w-5 h-5 rounded-lg border-2 border-gray-300 dark:border-gray-600
          text-primary
          transition-all duration-150
          focus:ring-2 focus:ring-primary/30 focus:ring-offset-0
          checked:bg-primary checked:border-primary
          cursor-pointer
          dark:bg-gray-800 dark:border-gray-600
        `}
        {...props}
      />
      {label && (
        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors">
          {label}
        </span>
      )}
    </label>
  );
}

function Toggle({ 
  label,
  checked = false,
  onChange,
  className = '',
  ...props 
}) {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-colors duration-200
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
          ${checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}
        `}
        {...props}
      >
        <span
          className={`
            inline-block h-5 w-5 rounded-full bg-white shadow-button
            transform transition-transform duration-200
            ${checked ? 'translate-x-5' : 'translate-x-0.5'}
          `}
        />
      </button>
      {label && (
        <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
      )}
    </label>
  );
}

Input.Textarea = Textarea;
Input.Select = Select;
Input.Checkbox = Checkbox;
Input.Toggle = Toggle;

export default Input;
