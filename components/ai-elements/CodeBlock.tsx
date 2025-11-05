import React, { useState, createContext, useContext } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyIcon } from '../icons/CopyIcon';
import { CheckIcon } from '../icons/CheckIcon';

interface CodeBlockContextType {
  code: string;
}

const CodeBlockContext = createContext<CodeBlockContextType | null>(null);

const useCodeBlock = () => {
  const context = useContext(CodeBlockContext);
  if (!context) {
    throw new Error('useCodeBlock must be used within a CodeBlock component');
  }
  return context;
};

interface CodeBlockProps {
  language: string;
  code: string;
  filename?: string;
  children?: React.ReactNode;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, code, filename, children }) => {
  return (
    <CodeBlockContext.Provider value={{ code }}>
      <div className="bg-background/50 rounded-lg border border-border my-2 text-sm font-mono animate-fade-in overflow-hidden">
        <div className="flex items-center justify-between bg-card/50 px-4 py-2 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{filename || language}</span>
          </div>
          {children}
        </div>
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{ margin: 0, padding: '1rem', backgroundColor: 'transparent' }}
          codeTagProps={{ style: { fontFamily: 'inherit', fontSize: '0.875rem' } }}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </CodeBlockContext.Provider>
  );
};

export const CodeBlockCopyButton: React.FC = () => {
  const { code } = useCodeBlock();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Copy code"
    >
      {copied ? (
        <>
          <CheckIcon className="w-4 h-4 text-green-400" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <CopyIcon className="w-4 h-4" />
          <span>Copy code</span>
        </>
      )}
    </button>
  );
};