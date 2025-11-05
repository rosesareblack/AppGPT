// components/ai-elements/MessageContent.tsx

import React from 'react';
import { Part, MessageRole, FunctionCallPart, GroundingMetadata } from '../../types';
import { Response } from './Response';
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from './Tool';
import { WebPreview, WebPreviewNavigation, WebPreviewUrl, WebPreviewControls, WebPreviewBody } from './WebPreview';
import { Actions, Action } from './Actions';
import { RefreshCcwIcon } from '../icons/RefreshCcwIcon';
import { CopyIcon } from '../icons/CopyIcon';
import { Loader } from './Loader';
import { Sources, SourcesTrigger, SourcesContent, Source } from './Sources';

interface MessageContentProps {
  parts: Part[];
  role: MessageRole;
  isLastModelMessage: boolean;
  isLoading: boolean;
  onRegenerate: () => void;
  onCopy: () => void;
  groundingMetadata?: GroundingMetadata;
}

const renderPart = (part: Part, index: number) => {
  if (part.type === 'text') {
    return <Response key={`text-${index}`}>{part.text}</Response>;
  } else if (part.type === 'function-call') {
    const fcPart = part as FunctionCallPart;
    if (fcPart.call.name === 'display_component_preview') {
      return (
        <WebPreview
          key={index}
          componentName={fcPart.call.args.component_name}
          htmlContent={fcPart.call.args.html_content}
        >
            <WebPreviewNavigation>
                <WebPreviewUrl />
                <WebPreviewControls />
            </WebPreviewNavigation>
            <WebPreviewBody />
        </WebPreview>
      );
    }
    // Generic tool display
    return (
        <Tool key={index} defaultOpen={true}>
            <ToolHeader type={fcPart.call.name} state={fcPart.status} />
            <ToolContent>
                <ToolInput input={fcPart.call.args} />
                {fcPart.output && <ToolOutput output={fcPart.output} />}
            </ToolContent>
        </Tool>
    );
  }
  return null;
};

export const MessageContent: React.FC<MessageContentProps> = ({
  parts,
  role,
  isLastModelMessage,
  isLoading,
  onRegenerate,
  onCopy,
  groundingMetadata,
}) => {
  const isUser = role === 'user';
  
  return (
    <div className={`max-w-full md:max-w-2xl lg:max-w-3xl px-5 py-3 rounded-2xl shadow-md ${isUser ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-card text-card-foreground rounded-bl-none'}`}>
        <div className="flex flex-col gap-2">
            {groundingMetadata && groundingMetadata.groundingChunks.length > 0 && (
                <Sources>
                    <SourcesTrigger count={groundingMetadata.groundingChunks.length} />
                    <SourcesContent>
                        {groundingMetadata.groundingChunks.map((chunk, index) => (
                           chunk.web && <Source key={chunk.web.uri} href={chunk.web.uri} title={chunk.web.title} index={index + 1} />
                        ))}
                    </SourcesContent>
                </Sources>
            )}

            {parts.map(renderPart)}
            {role === 'model' && isLoading && parts.length === 0 && (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader size={16} />
                    <span>Thinking...</span>
                </div>
            )}
        </div>
        {isLastModelMessage && !isLoading && (
            <Actions>
                <Action label="Regenerate" onClick={onRegenerate}>
                    <RefreshCcwIcon className="w-4 h-4" />
                </Action>
                <Action label="Copy" onClick={onCopy}>
                    <CopyIcon className="w-4 h-4" />
                </Action>
            </Actions>
        )}
    </div>
  );
};