import React from 'react';

// Main container for the action buttons
export const Actions: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex items-center justify-end -mr-2 mt-1 space-x-1">
      {children}
    </div>
  );
};

// Individual action button with a tooltip
interface ActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: React.ReactNode;
}

export const Action: React.FC<ActionProps> = ({ label, children, ...props }) => {
  return (
    <div className="relative group">
      <button
        {...props}
        className="flex items-center justify-center p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent disabled:opacity-50"
        aria-label={label}
      >
        {children}
      </button>
      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {label}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-popover"></div>
      </div>
    </div>
  );
};