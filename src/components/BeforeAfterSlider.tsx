'use strict';
'use client';

import React, { useState, useRef, useEffect } from 'react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export default function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = 'Before',
  afterLabel = 'After',
}: BeforeAfterSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video md:aspect-[16/10] overflow-hidden rounded-sm border border-beige select-none cursor-ew-resize"
      onMouseDown={() => setIsDragging(true)}
      onTouchStart={() => setIsDragging(true)}
    >
      {/* After Image (Base) */}
      <img
        src={afterImage}
        alt="After treatment"
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      <span className="absolute bottom-4 right-4 bg-charcoal/80 text-ivory text-2xs tracking-widest uppercase px-3 py-1.5 rounded-xs pointer-events-none backdrop-blur-xs">
        {afterLabel}
      </span>

      {/* Before Image (Overlayed & Clipped) */}
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${sliderPosition}%` }}
      >
        <div className="absolute inset-0 w-full h-full aspect-video md:aspect-[16/10] min-w-[300px]">
          <img
            src={beforeImage}
            alt="Before treatment"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ width: containerRef.current?.getBoundingClientRect().width || '100vw' }}
            draggable={false}
          />
        </div>
        <span className="absolute bottom-4 left-4 bg-charcoal/80 text-ivory text-2xs tracking-widest uppercase px-3 py-1.5 rounded-xs pointer-events-none backdrop-blur-xs">
          {beforeLabel}
        </span>
      </div>

      {/* Slider Bar & Handle */}
      <div
        className="absolute inset-y-0 w-[2px] bg-gold cursor-ew-resize flex items-center justify-center"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute w-8 h-8 rounded-full bg-ivory border border-gold shadow-md flex items-center justify-center text-gold text-xs font-semibold hover:scale-110 transition-transform">
          &#8596;
        </div>
      </div>
    </div>
  );
}
