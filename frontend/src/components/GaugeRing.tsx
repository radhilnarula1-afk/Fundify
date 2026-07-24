'use client';

import React from 'react';

interface GaugeRingProps {
  score: number; // 0 - 100
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export const GaugeRing: React.FC<GaugeRingProps> = ({
  score,
  size = 140,
  strokeWidth = 8,
  label = 'Readiness'
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(150, 150, 150, 0.2)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-slate-900 dark:stroke-white transition-all duration-1000 ease-out"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="square"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-black font-sans text-slate-900 dark:text-white tracking-tighter">{score}%</span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-slate-600 dark:text-slate-400 mt-0.5 font-bold">{label}</span>
      </div>
    </div>
  );
};
