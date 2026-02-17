import React from 'react';

export const ProductSkeleton = () => {
  return (
    <div className="bg-white rounded-lg overflow-hidden animate-pulse">
      <div className="bg-stone-200 aspect-[3/4] w-full mb-4"></div>
      <div className="p-4 flex flex-col items-center space-y-3">
        <div className="h-3 bg-stone-200 w-1/3 rounded"></div>
        <div className="h-5 bg-stone-200 w-3/4 rounded"></div>
        <div className="h-4 bg-stone-200 w-1/4 rounded"></div>
      </div>
    </div>
  );
};
