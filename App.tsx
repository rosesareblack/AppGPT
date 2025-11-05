import React from 'react';
import AiChatbot from './components/AiChatbot';
import { SidebarProvider } from './components/ui/sidebar';

const App: React.FC = () => {
  return (
    <SidebarProvider>
      <main className="flex items-center justify-center min-h-screen bg-background text-foreground p-4">
        <AiChatbot />
      </main>
    </SidebarProvider>
  );
};

export default App;