import React from 'react';
import ReactMarkdown from 'https://esm.sh/react-markdown@9';
import remarkGfm from 'https://esm.sh/remark-gfm@4';
import { CodeBlock, CodeBlockCopyButton } from './CodeBlock';

export const Response: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (typeof children !== 'string') {
    return <div className="whitespace-pre-wrap leading-relaxed">{children}</div>;
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
        h1: ({node, ...props}) => <h1 className="text-2xl font-bold my-4" {...props} />,
        h2: ({node, ...props}) => <h2 className="text-xl font-bold my-3" {...props} />,
        h3: ({node, ...props}) => <h3 className="text-lg font-bold my-2" {...props} />,
        ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-2" {...props} />,
        ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-2" {...props} />,
        li: ({node, ...props}) => <li className="mb-1" {...props} />,
        // Fix: Add target and rel to links for security.
        a: ({node, ...props}) => <a className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
        // Fix: Use CodeBlock component for syntax highlighting.
        code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');
            return !inline ? (
              <CodeBlock language={match ? match[1] : 'text'} code={codeString}>
                <CodeBlockCopyButton />
              </CodeBlock>
            ) : (
              <code className="bg-background/50 text-sm font-mono py-0.5 px-1 rounded" {...props}>
                {children}
              </code>
            );
          },
      }}
    >
      {children || '...'}
    </ReactMarkdown>
  );
};
