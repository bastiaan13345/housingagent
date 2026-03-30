import React from 'react';

const statusStyles = {
  success: 'bg-success/15 text-success dark:bg-success/20 dark:text-success-300',
  warning: 'bg-warning/15 text-warning dark:bg-warning/20 dark:text-warning-300',
  error: 'bg-error/15 text-error dark:bg-error/20 dark:text-error-300',
  info: 'bg-info/15 text-info dark:bg-info/20 dark:text-info-300',
  neutral: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  new: 'bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary-300',
  seen: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  applied: 'bg-success/15 text-success dark:bg-success/20 dark:text-success-300',
  rejected: 'bg-error/15 text-error dark:bg-error/20 dark:text-error-300',
  archived: 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500',
};

const sizes = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-3 py-1 text-xs',
  lg: 'px-4 py-1.5 text-sm',
};

function Badge({ 
  children, 
  variant = 'neutral', 
  size = 'md',
  className = '',
  hoverEffect = false
}) {
  return (
    <span
      className={`
        inline-flex items-center justify-center
        font-medium rounded-full
        ${statusStyles[variant]}
        ${sizes[size]}
        ${hoverEffect ? 'badge-hover cursor-default' : ''}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

function StatusBadge({ status, size = 'md' }) {
  const statusLabels = {
    new: 'New',
    seen: 'Seen',
    applied: 'Applied',
    rejected: 'Rejected',
    archived: 'Archived',
  };

  return (
    <Badge variant={status} size={size}>
      {statusLabels[status] || status}
    </Badge>
  );
}

function ScoreBadge({ score, size = 'md' }) {
  let variant = 'neutral';
  let label = score;

  if (score >= 80) {
    variant = 'success';
  } else if (score >= 60) {
    variant = 'info';
  } else if (score >= 40) {
    variant = 'warning';
  } else if (score > 0) {
    variant = 'error';
  }

  return (
    <Badge variant={variant} size={size}>
      <span className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        {label}
      </span>
    </Badge>
  );
}

function SourceBadge({ source, size = 'md' }) {
  const sourceColors = {
    pararius: 'bg-blue-500/15 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    funda: 'bg-orange-500/15 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400',
    kamernet: 'bg-purple-500/15 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
    huurwoningen: 'bg-green-500/15 text-green-600 dark:bg-green-500/20 dark:text-green-400',
    renthunter: 'bg-pink-500/15 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400',
    default: 'bg-gray-500/15 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400',
  };

  const variant = sourceColors[source?.toLowerCase()] || sourceColors.default;

  return (
    <Badge variant={variant} size={size}>
      {source}
    </Badge>
  );
}

export { Badge, StatusBadge, ScoreBadge, SourceBadge };
export default Badge;
