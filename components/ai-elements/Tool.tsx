import React, { useState, createContext, useContext, PropsWithChildren } from 'react';
import { WrenchIcon } from '../icons/WrenchIcon';

type ToolState = 'running' | 'completed' | 'error';

interface ToolContextType {
  isOpen: boolean;
  toggle: () => void;
}

const ToolContext = createContext<ToolContextType | null>(null);

const useTool = () => {
  const context = useContext(ToolContext);
  if (!context) {
    throw new Error('useTool must be used within a Tool component');
  }
  return context;
};

export const Tool: React.FC<PropsWithChildren<{ defaultOpen?: boolean }>> = ({ children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const toggle = () => setIsOpen(prev => !prev);

  return (
    <ToolContext.Provider value={{ isOpen, toggle }}>
      <div className="bg-card/50 rounded-lg border border-border my-2 text-sm animate-fade-in">
        {children}
      </div>
    </ToolContext.Provider>
  );
};

const stateStyles: Record<ToolState, { dot: string; text: string; label: string }> = {
  running: { dot: 'bg-yellow-400 animate-pulse', text: 'text-yellow-400', label: 'Running' },
  completed: { dot: 'bg-green-400', text: 'text-green-400', label: 'Completed' },
  error: { dot: 'bg-red-400', text: 'text-red-400', label: 'Error' },
};

export const ToolHeader: React.FC<{ type: string; state: ToolState }> = ({ type, state }) => {
  const { toggle } = useTool();
  const styles = stateStyles[state];

  return (
    <button onClick={toggle} className="flex items-center gap-3 w-full text-left p-3">
      <WrenchIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <span className="font-mono font-semibold text-foreground">{type}</span>
      <div className="ml-auto flex items-center gap-2">
         <div className={`w-2 h-2 rounded-full ${styles.dot}`}></div>
         <span className={`text-xs font-semibold ${styles.text}`}>{styles.label}</span>
      </div>
    </button>
  );
};

export const ToolContent: React.FC<PropsWithChildren<{}>> = ({ children }) => {
  const { isOpen } = useTool();
  return isOpen ? <div className="px-3 pb-3">{children}</div> : null;
};

export const ToolInput: React.FC<{ input: any }> = ({ input }) => (
  <div className="border-t border-border pt-2">
    <h4 className="text-xs text-muted-foreground font-semibold mb-1 uppercase tracking-wider">Parameters</h4>
    <pre className="text-xs text-foreground bg-background/50 p-2 rounded-md overflow-x-auto">
      {JSON.stringify(input, null, 2)}
    </pre>
  </div>
);

export const ToolOutput: React.FC<{ output?: any; errorText?: string }> = ({ output, errorText }) => (
  <div className="border-t border-border pt-2 mt-2">
    <h4 className={`text-xs font-semibold mb-1 uppercase tracking-wider ${errorText ? 'text-destructive' : 'text-muted-foreground'}`}>
      {errorText ? 'Error' : 'Result'}
    </h4>
    <pre className="text-xs text-foreground bg-background/50 p-2 rounded-md overflow-x-auto">
      {errorText ? errorText : JSON.stringify(output, null, 2)}
    </pre>
  </div>
);