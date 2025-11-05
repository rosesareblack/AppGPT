import React, { createContext, useContext, useState, PropsWithChildren } from 'react';
import { cn } from '../../lib/utils';
import { MenuIcon } from '../icons/MenuIcon';
import { SparklesIcon } from '../icons/SparklesIcon';

// --- Context Setup ---
interface SidebarContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const SidebarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};


// --- Main Sidebar Components ---

const SidebarOverlay: React.FC = () => {
  const { isOpen, setIsOpen } = useSidebar();
  if (!isOpen) return null;

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="fixed inset-0 bg-black/50 z-40 animate-overlay-fade-in"
      aria-hidden="true"
    />
  );
};


const Sidebar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => {
    const { isOpen } = useSidebar();
    return (
      <>
        <SidebarOverlay />
        <aside
          ref={ref}
          className={cn(
            'fixed top-0 left-0 h-full w-72 bg-sidebar text-sidebar-foreground border-r border-sidebar-border z-50 transition-transform duration-300 ease-in-out flex flex-col',
            isOpen ? 'translate-x-0' : '-translate-x-full',
            className
          )}
          {...props}
        >
          {children}
        </aside>
      </>
    );
  }
);
Sidebar.displayName = 'Sidebar';


export const SidebarHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('p-4 border-b border-sidebar-border flex-shrink-0', className)} {...props} />
    )
);
SidebarHeader.displayName = 'SidebarHeader';

export const SidebarContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('flex-grow p-4 overflow-y-auto', className)} {...props} />
    )
);
SidebarContent.displayName = 'SidebarContent';

export const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('p-4 border-t border-sidebar-border flex-shrink-0', className)} {...props} />
    )
);
SidebarFooter.displayName = 'SidebarFooter';


// --- Sidebar Trigger ---

export const SidebarTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, ...props }, ref) => {
    const { setIsOpen } = useSidebar();
    return (
      <button
        ref={ref}
        className={cn("p-2 rounded-md text-muted-foreground hover:text-foreground transition-colors", className)}
        onClick={() => setIsOpen(o => !o)}
        aria-label="Toggle sidebar"
        {...props}
      >
        {children || <MenuIcon className="w-6 h-6" />}
      </button>
    );
  }
);
SidebarTrigger.displayName = 'SidebarTrigger';

// --- Navigation Components ---
export const SidebarNav: React.FC<PropsWithChildren<{ title?: string }>> = ({ children, title }) => (
    <nav className="flex flex-col gap-2">
        {title && <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>}
        <ul>{children}</ul>
    </nav>
);

interface SidebarNavItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    icon?: React.ReactNode;
    isActive?: boolean;
}

export const SidebarNavItem = React.forwardRef<HTMLAnchorElement, SidebarNavItemProps>(
    ({ children, icon, className, isActive, ...props }, ref) => (
        <li>
            <a
                ref={ref}
                className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-accent/50',
                    className
                )}
                {...props}
            >
                {icon && React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5 flex-shrink-0' })}
                <span className="truncate flex-grow">{children}</span>
            </a>
        </li>
    )
);
SidebarNavItem.displayName = 'SidebarNavItem';

export { Sidebar };