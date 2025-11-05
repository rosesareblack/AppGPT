import React, { createContext, useContext, useState, useEffect } from 'react';

const RefreshCwIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
);

const ExternalLinkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
);

interface WebPreviewContextType {
  iframeSrc: string;
  iframeKey: number;
  reload: () => void;
  componentName: string;
}

const WebPreviewContext = createContext<WebPreviewContextType | null>(null);

const useWebPreview = () => {
  const context = useContext(WebPreviewContext);
  if (!context) {
    throw new Error('useWebPreview must be used within a WebPreview component');
  }
  return context;
};

export const WebPreview: React.FC<React.PropsWithChildren<{ htmlContent: string; componentName: string }>> = ({ children, htmlContent, componentName }) => {
  const [iframeSrc, setIframeSrc] = useState<string>('');
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    if(!htmlContent) return;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    setIframeSrc(url);
    
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [htmlContent]);

  const reload = () => {
    setIframeKey(prev => prev + 1);
  };
  
  return (
    <WebPreviewContext.Provider value={{ iframeSrc, iframeKey, reload, componentName }}>
      <div className="bg-background/70 rounded-lg border border-border my-2 text-sm animate-fade-in overflow-hidden">
        {children}
      </div>
    </WebPreviewContext.Provider>
  );
};

export const WebPreviewNavigation: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
    return (
      <div className="flex items-center gap-2 bg-card/50 px-2 py-2 border-b border-border">
        {children}
      </div>
    );
};

export const WebPreviewUrl: React.FC = () => {
    const { componentName } = useWebPreview();
    return (
        <div className="flex-grow bg-background/50 rounded-md px-3 py-1.5 border border-transparent text-xs text-muted-foreground truncate">
            {componentName} Preview
        </div>
    );
}


export const WebPreviewControls: React.FC = () => {
    const { reload, iframeSrc } = useWebPreview();

    const openInNewTab = () => {
        if (iframeSrc) {
            window.open(iframeSrc, '_blank');
        }
    }

    return (
        <div className="flex items-center gap-1">
            <button onClick={reload} className="p-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="Reload preview">
                <RefreshCwIcon className="w-4 h-4" />
            </button>
            <button onClick={openInNewTab} className="p-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="Open in new tab">
                <ExternalLinkIcon className="w-4 h-4" />
            </button>
        </div>
    )
}

export const WebPreviewBody: React.FC<{className?: string}> = ({className}) => {
  const { iframeSrc, iframeKey } = useWebPreview();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
  }, [iframeSrc, iframeKey]);

  if (!iframeSrc) return null;

  return (
    <div className={`relative w-full h-64 bg-background ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background">
          <div className="w-6 h-6 border-2 border-border border-t-foreground rounded-full animate-spin"></div>
        </div>
      )}
      <iframe
        key={iframeKey}
        src={iframeSrc}
        title="Component Preview"
        sandbox="allow-scripts"
        className={`w-full h-full border-0 transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
};