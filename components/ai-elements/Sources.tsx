import React, { useState, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';
import { BookIcon } from '../icons/BookIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';

interface SourcesContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SourcesContext = createContext<SourcesContextType | undefined>(undefined);

const useSources = () => {
  const context = useContext(SourcesContext);
  if (!context) {
    throw new Error('useSources must be used within a Sources component');
  }
  return context;
};

export const Sources: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <SourcesContext.Provider value={{ open, setOpen }}>
      <div className="text-sm my-2 animate-fade-in">{children}</div>
    </SourcesContext.Provider>
  );
};

export const SourcesTrigger: React.FC<{ count: number }> = ({ count }) => {
  const { open, setOpen } = useSources();
  if (count === 0) return null;

  return (
    <button
      onClick={() => setOpen(o => !o)}
      className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      aria-expanded={open}
    >
      <BookIcon className="w-3.5 h-3.5" />
      <span>Used {count} source{count > 1 ? 's' : ''}</span>
      <ChevronDownIcon className={cn('w-4 h-4 transition-transform duration-200', open && 'rotate-180')} />
    </button>
  );
};

export const SourcesContent: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const { open } = useSources();

  if (!open) return null;

  return (
    <div className="mt-2 pl-2 border-l border-border animate-fade-in">
      <div className="flex flex-col gap-2.5 pt-1">{children}</div>
    </div>
  );
};

interface SourceProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  title: string;
  index: number;
}

export const Source: React.FC<SourceProps> = ({ href, title, index, ...props }) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-2 text-muted-foreground hover:text-foreground transition-colors"
      {...props}
    >
      <div className="flex-shrink-0 w-4 h-4 mt-0.5 text-xs flex items-center justify-center bg-background border border-border rounded-full">{index}</div>
      <div className="flex flex-col">
        <span className="truncate group-hover:underline leading-tight">{title}</span>
        <span className="text-xs text-muted-foreground/70 truncate">{new URL(href).hostname}</span>
      </div>
    </a>
  );
};
