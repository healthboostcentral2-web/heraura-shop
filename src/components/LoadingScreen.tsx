import React from 'react';

export const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-stone-50 flex flex-col items-center justify-center z-50">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-stone-200 border-t-primary rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-primary text-xl">H</span>
        </div>
      </div>
      <p className="mt-4 font-serif text-stone-500 animate-pulse tracking-widest text-sm">LOADING HERAURA</p>
    </div>
  );
};