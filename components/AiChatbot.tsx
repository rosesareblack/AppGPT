// This file contains the main AiChatbot component that brings all the pieces together.
import React, { useRef, useEffect, useState } from 'react';
import { useChat } from '../hooks/useChat';
import {
  Conversation,
  ConversationContent,
  Message,
  MessageContent,
  Loader,
} from './ai-elements';
import { Button } from './ui/button';
import { SendIcon } from './icons/SendIcon';
import { MicIcon } from './icons/MicIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { MenuIcon } from './icons/MenuIcon';
import { FolderIcon } from './icons/FolderIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SettingsIcon } from './icons/SettingsIcon';
import { LogOutIcon } from './icons/LogOutIcon';
import { UserIcon } from './icons/UserIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { 
    DropdownMenu, 
    DropdownMenuTrigger, 
    DropdownMenuContent, 
    DropdownMenuItem 
} from './ui/dropdown-menu';
import { 
    Sidebar, 
    SidebarTrigger,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarNav,
    SidebarNavItem,
} from './ui/sidebar';

const AiChatbot: React.FC = () => {
  const { messages, isLoading, sendMessage, regenerateLastResponse, copyLastResponse, selectedModel, setSelectedModel, reset } = useChat();
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
        sendMessage(input);
        setInput('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e as unknown as React.FormEvent);
    }
  };

  const lastModelMessageIndex = messages.findLastIndex(m => m.role === 'model');
  
  return (
    <>
    <Sidebar>
        <SidebarHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <SparklesIcon className="w-5 h-5 text-primary-foreground" />
                </div>
                <h2 className="font-semibold text-lg">PrismAI</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={reset}>
                <PlusIcon className="w-5 h-5" />
                <span className="sr-only">New Chat</span>
            </Button>
        </SidebarHeader>
        <SidebarContent>
            <SidebarNav title="Recent">
                <SidebarNavItem href="#" icon={<FolderIcon />} isActive>
                    Exploring Shadcn UI
                </SidebarNavItem>
                <SidebarNavItem href="#" icon={<FolderIcon />}>
                    Building a Landing Page
                </SidebarNavItem>
                <SidebarNavItem href="#" icon={<FolderIcon />}>
                    React Best Practices
                </SidebarNavItem>
            </SidebarNav>
        </SidebarContent>
        <SidebarFooter>
            <SidebarNav>
                <SidebarNavItem href="#" icon={<UserIcon />}>
                    Jane Doe
                </SidebarNavItem>
                 <SidebarNavItem href="#" icon={<SettingsIcon />}>
                    Settings
                </SidebarNavItem>
                <SidebarNavItem href="#" icon={<LogOutIcon />}>
                    Log Out
                </SidebarNavItem>
            </SidebarNav>
        </SidebarFooter>
    </Sidebar>
    <div className="relative w-full max-w-4xl h-[90vh] bg-card rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border">
      <header className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
            <SidebarTrigger>
                <MenuIcon className="w-6 h-6" />
            </SidebarTrigger>
            <h1 className="text-xl font-bold">
                AI Assistant
            </h1>
        </div>
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                        {selectedModel === 'gemini-2.5-pro' ? 'Gemini 2.5 Pro' : 'Gemini 2.5 Flash'}
                        <ChevronDownIcon className="w-4 h-4 text-muted-foreground" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setSelectedModel('gemini-2.5-flash')}>
                        Gemini 2.5 Flash
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setSelectedModel('gemini-2.5-pro')}>
                        Gemini 2.5 Pro
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" onClick={reset}>Reset</Button>
        </div>
      </header>
      <Conversation>
        <ConversationContent>
              {messages.map((msg, index) => (
                  <Message key={msg.id} from={msg.role}>
                      <MessageContent 
                          parts={msg.parts}
                          role={msg.role}
                          isLastModelMessage={index === lastModelMessageIndex}
                          isLoading={isLoading}
                          onRegenerate={regenerateLastResponse}
                          onCopy={copyLastResponse}
                          groundingMetadata={msg.groundingMetadata}
                      />
                  </Message>
              ))}
              <div ref={endOfMessagesRef} />
        </ConversationContent>
        
        <div className="p-4 border-t border-border bg-background/50 flex-shrink-0">
            <form onSubmit={handleSendMessage} className="relative">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask me anything..."
                    rows={1}
                    className="w-full bg-input rounded-lg py-3 pl-4 pr-28 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                    disabled={isLoading}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                     <Button type="button" size="icon" variant="ghost" className="text-muted-foreground" aria-label="Use voice">
                        <MicIcon className="w-5 h-5" />
                    </Button>
                    <Button
                        type="submit"
                        size="icon"
                        disabled={isLoading || !input.trim()}
                        className="w-10 h-10 bg-primary rounded-lg text-primary-foreground hover:bg-primary/90 disabled:bg-secondary disabled:cursor-not-allowed"
                        aria-label="Send message"
                    >
                        {isLoading ? (
                            <Loader size={20} className="text-primary-foreground" />
                        ) : (
                        <SendIcon className="w-5 h-5" />
                        )}
                    </Button>
                </div>
            </form>
        </div>
      </Conversation>
    </div>
    </>
  );
};

export default AiChatbot;