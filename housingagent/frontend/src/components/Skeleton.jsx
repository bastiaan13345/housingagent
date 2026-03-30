import React from 'react';

function Skeleton({ className = '', variant = 'text' }) {
  const baseStyles = 'skeleton';
  
  const variants = {
    text: 'h-4 w-full',
    title: 'h-6 w-3/4',
    avatar: 'w-10 h-10 rounded-full',
    card: 'h-48 w-full rounded-2xl',
    button: 'h-10 w-24 rounded-xl',
    image: 'h-48 w-full rounded-xl',
    badge: 'h-6 w-16 rounded-full',
    input: 'h-11 w-full rounded-lg',
    row: 'h-20 w-full rounded-lg',
  };

  return (
    <div 
      className={`${baseStyles} ${variants[variant]} ${className}`}
    />
  );
}

function SkeletonCard({ showImage = true }) {
  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden p-5">
      {showImage && <Skeleton variant="image" className="mb-4" />}
      <Skeleton variant="title" className="mb-2" />
      <Skeleton variant="text" className="w-1/2 mb-4" />
      <div className="flex justify-between pt-4 border-t border-gray-100">
        <Skeleton variant="text" className="w-16" />
        <Skeleton variant="badge" />
      </div>
    </div>
  );
}

function SkeletonListingRow() {
  return (
    <div className="flex items-center gap-4 p-4 bg-white border-b border-gray-100">
      <Skeleton variant="image" className="w-32 h-24 rounded-xl flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <Skeleton variant="title" className="mb-2" />
        <Skeleton variant="text" className="w-1/3 mb-2" />
        <Skeleton variant="text" className="w-20" />
      </div>
      <div className="flex flex-col items-end gap-2">
        <Skeleton variant="title" className="w-20" />
        <div className="flex gap-2">
          <Skeleton variant="button" />
          <Skeleton variant="button" />
        </div>
      </div>
    </div>
  );
}

function SkeletonStats() {
  return (
    <div className="bg-white rounded-2xl shadow-card p-7">
      <div className="flex flex-col gap-4">
        <Skeleton variant="avatar" className="mb-2" />
        <Skeleton variant="title" className="w-24" />
        <Skeleton variant="text" className="w-16" />
      </div>
    </div>
  );
}

function SkeletonForm() {
  return (
    <div className="bg-white rounded-2xl shadow-card p-7 space-y-6">
      <Skeleton variant="title" className="w-1/3 mb-4" />
      <div className="space-y-4">
        <Skeleton variant="input" />
        <Skeleton variant="input" />
        <Skeleton variant="input" />
      </div>
      <div className="flex gap-3 pt-4">
        <Skeleton variant="button" className="w-32" />
        <Skeleton variant="button" variant="secondary" className="w-32" />
      </div>
    </div>
  );
}

export { Skeleton, SkeletonCard, SkeletonListingRow, SkeletonStats, SkeletonForm };
export default Skeleton;