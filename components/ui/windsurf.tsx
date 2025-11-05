import React from 'react';
import { cn } from '../../lib/utils';

interface WindsurfProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  backgroundClassName?: string;
}

/**
 * A container component with an animated, wind-like background effect.
 * It uses SVG filters to create a dynamic, textured background.
 */
export const Windsurf: React.FC<WindsurfProps> = ({
  children,
  className,
  backgroundClassName,
  ...props
}) => {
  const uniqueId = React.useId();
  const filterId = `wind-filter-${uniqueId}`;
  const gradientId = `wind-gradient-${uniqueId}`;

  return (
    <div className={cn("relative p-8 rounded-lg overflow-hidden bg-card text-card-foreground", className)} {...props}>
      <div 
        aria-hidden="true" 
        className={cn("absolute inset-0 w-full h-full", backgroundClassName)}
      >
        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id={filterId}>
              <feTurbulence type="fractalNoise" baseFrequency="0.01 0.03" numOctaves="1" seed="2" result="warp" />
              <feDisplacementMap xChannelSelector="R" yChannelSelector="G" scale="30" in="SourceGraphic" in2="warp" />
            </filter>
            <linearGradient id={gradientId} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" style={{ stopColor: 'var(--primary)', stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: 'var(--accent)', stopOpacity: 0.3 }} />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${gradientId})`} filter={`url(#${filterId})`}>
            <animate 
              attributeName="baseFrequency" 
              dur="12s" 
              values="0.01 0.03;0.02 0.05;0.01 0.03" 
              repeatCount="indefinite" 
            />
          </rect>
        </svg>
      </div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
