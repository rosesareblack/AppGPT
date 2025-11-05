import React from 'react';

export const Conversation: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="flex flex-col h-full w-full">{children}</div>;
};
