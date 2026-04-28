'use client';

import { useState, useEffect } from 'react';

interface WaveformProps {
  isActive: boolean;
  className?: string;
}

export function Waveform({ isActive, className = '' }: WaveformProps) {
  const [bars, setBars] = useState<number[]>([]);

  useEffect(() => {
    if (!isActive) {
      setBars([]);
      return;
    }

    const interval = setInterval(() => {
      setBars(prev => {
        const newBars = Array.from({ length: 20 }, (_, i) => {
          if (i < prev.length) return prev[i];
          return Math.random() * 100;
        });
        return newBars;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <div className={`flex items-end space-x-1 h-16 ${className}`}>
      {Array.from({ length: 20 }, (_, i) => (
        <div
          key={i}
          className={`w-1 bg-blue-500 transition-all duration-100 ${
            isActive ? 'wave-animation' : ''
          }`}
          style={{
            height: isActive ? `${bars[i] || 20}%` : '20%',
            animationDelay: `${i * 50}ms`
          }}
        />
      ))}
    </div>
  );
}
