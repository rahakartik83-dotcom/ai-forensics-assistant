import React from 'react';

export default function Card({
  children,
  className = '',
  hover = false,
  glass = true,
  glow = false,
  ...props
}) {
  return (
    <div
      className={`rounded-xl border border-[#1F2937] ${
        glass ? 'bg-[#111827]/80 backdrop-blur-md' : 'bg-[#111827]'
      } ${
        hover ? 'transition-all duration-200 hover:border-gray-600 hover:shadow-xl hover:shadow-black/40 hover:-translate-y-0.5' : ''
      } ${
        glow ? 'border-blue-500/40 shadow-lg shadow-blue-500/10' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
