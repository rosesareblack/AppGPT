import React from 'react';

export const ConversationContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex-grow p-6 overflow-y-auto">
      <div className="flex flex-col space-y-4">{children}</div>
    </div>
  );
};
