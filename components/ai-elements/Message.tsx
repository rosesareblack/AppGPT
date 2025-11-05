import React from 'react';
import { MessageRole } from '../../types';
import { UserIcon } from '../icons/UserIcon';
import { SparklesIcon } from '../icons/SparklesIcon';

interface MessageProps {
  from: MessageRole;
  children: React.ReactNode;
}

export const Message: React.FC<MessageProps> = ({ from, children }) => {
  const isUser = from === 'user';
  if (from === 'tool') return null; // Don't render tool result messages

  return (
    <div className={`flex items-start gap-4 animate-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg">
          <SparklesIcon className="w-6 h-6 text-primary-foreground" />
        </div>
      )}
      
      {children}
      
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center shadow-lg">
          <UserIcon className="w-6 h-6 text-secondary-foreground" />
        </div>
      )}
    </div>
  );
};