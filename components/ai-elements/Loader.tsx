import React from 'react';
import { cn } from '../../lib/utils';

interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
}

export const Loader: React.FC<LoaderProps> = ({ size = 16, className, ...props }) => {
  return (
    <div
      role="status"
      className={cn('animate-spin rounded-full border-2 border-current border-t-transparent', className)}
      style={{
        width: size,
        height: size,
      }}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
