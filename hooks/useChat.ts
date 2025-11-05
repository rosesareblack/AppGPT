// hooks/useChat.ts

import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, GeminiModel, Part, FunctionCallPart, FunctionResponsePart, TextPart, GroundingMetadata } from '../types';
import { streamChat } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: uuidv4(),
      role: 'model',
      parts: [{ type: 'text', text: 'Hello! How can I help you with PrismUI today?' }],
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [selectedModel, setSelectedModel] = useState<GeminiModel>('gemini-2.5-flash');

  const processStream = useCallback(async (stream: AsyncGenerator<GenerateContentResponse>) => {
    let finalModelMessage: Message | null = null;
    const modelMessageId = uuidv4();

    // Create a placeholder message to be updated as the stream comes in
    const placeholderMessage: Message = { id: modelMessageId, role: 'model', parts: [] };
    setMessages(prev => [...prev, placeholderMessage]);

    for await (const chunk of stream) {
        setMessages(prevMessages => {
            return prevMessages.map(msg => {
                if (msg.id === modelMessageId) {
                    const updatedMsg = { ...msg };

                    // Aggregate Text
                    const textContent = chunk.text;
                    if (textContent) {
                        let textPart = updatedMsg.parts.find(p => p.type === 'text') as TextPart;
                        if (textPart) {
                            textPart.text += textContent;
                        } else {
                            updatedMsg.parts.push({ type: 'text', text: textContent });
                        }
                    }

                    // Aggregate Function Calls
                    if (chunk.functionCalls) {
                        for (const fc of chunk.functionCalls) {
                            if (!updatedMsg.parts.some(p => p.type === 'function-call' && p.call.name === fc.name && JSON.stringify(p.call.args) === JSON.stringify(fc.args))) {
                                updatedMsg.parts.push({
                                    type: 'function-call',
                                    id: `fc-${updatedMsg.id}-${updatedMsg.parts.length}`,
                                    call: fc,
                                    status: 'running'
                                });
                            }
                        }
                    }
                    
                    // Aggregate and de-duplicate Grounding Metadata
                    const groundingMetadata = chunk.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;
                    if (groundingMetadata?.groundingChunks?.length) {
                        if (!updatedMsg.groundingMetadata) {
                            updatedMsg.groundingMetadata = { groundingChunks: [] };
                        }
                        const existingUris = new Set(updatedMsg.groundingMetadata.groundingChunks.map(c => c.web.uri));
                        for (const newChunk of groundingMetadata.groundingChunks) {
                            if (newChunk.web && !existingUris.has(newChunk.web.uri)) {
                                updatedMsg.groundingMetadata.groundingChunks.push(newChunk);
                                existingUris.add(newChunk.web.uri);
                            }
                        }
                    }

                    finalModelMessage = updatedMsg;
                    return updatedMsg;
                }
                return msg;
            });
        });
    }
    return finalModelMessage;
  }, []);
  
  const sendMessage = useCallback(async (input: string) => {
    setIsLoading(true);
    setError(null);

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      parts: [{ type: 'text', text: input }],
    };
    const messagesWithUser = [...messages, userMessage];
    setMessages(messagesWithUser);

    try {
      const stream = streamChat(messagesWithUser, selectedModel);
      const finalModelMessage = await processStream(stream);

      if (!finalModelMessage) {
        // No response, but don't throw an error, just finish.
        return;
      }

      const functionCallParts = finalModelMessage.parts.filter(p => p.type === 'function-call') as FunctionCallPart[];
      
      if (functionCallParts.length > 0) {
        let messagesWithToolUpdates = [...messagesWithUser, finalModelMessage];
        const toolMessages: Message[] = [];

        for (const fcPart of functionCallParts) {
            // This is a placeholder for actual tool execution.
            const toolOutput = { success: true, message: `Component preview for '${fcPart.call.args.component_name}' displayed.` };
            
            messagesWithToolUpdates = messagesWithToolUpdates.map(msg => msg.id === finalModelMessage.id ? {
                ...msg,
                parts: msg.parts.map(p => p.id === fcPart.id ? { ...p, status: 'completed', output: toolOutput } as FunctionCallPart : p)
            } : msg);
            
            toolMessages.push({
                id: uuidv4(),
                role: 'tool',
                parts: [{
                    type: 'function-response',
                    id: fcPart.id,
                    call: fcPart.call,
                    output: toolOutput
                } as FunctionResponsePart],
            });
        }
        
        const messagesForNextTurn = [...messagesWithToolUpdates, ...toolMessages];
        setMessages(messagesForNextTurn);

        const secondStream = streamChat(messagesForNextTurn, selectedModel);
        await processStream(secondStream);
      }
    } catch (e: any) {
      setError(e);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'model',
        parts: [{ type: 'text', text: 'Sorry, something went wrong. Please try again.' }],
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, selectedModel, processStream]);

  const regenerateLastResponse = useCallback(async () => {
    const lastUserMessageIndex = messages.findLastIndex(m => m.role === 'user');
    if (lastUserMessageIndex === -1) return;
    
    const messagesToResend = messages.slice(0, lastUserMessageIndex + 1);
    
    setMessages(messagesToResend);
    
    setIsLoading(true);
    setError(null);
    try {
      const stream = streamChat(messagesToResend, selectedModel);
      const finalModelMessage = await processStream(stream);

      if (!finalModelMessage) {
        // No response, but don't throw an error, just finish.
        return;
      }

      const functionCallParts = finalModelMessage.parts.filter(p => p.type === 'function-call') as FunctionCallPart[];
      
      if (functionCallParts.length > 0) {
        let messagesWithToolUpdates = [...messagesToResend, finalModelMessage];
        const toolMessages: Message[] = [];

        for (const fcPart of functionCallParts) {
            // This is a placeholder for actual tool execution.
            const toolOutput = { success: true, message: `Component preview for '${fcPart.call.args.component_name}' displayed.` };
            
            messagesWithToolUpdates = messagesWithToolUpdates.map(msg => msg.id === finalModelMessage.id ? {
                ...msg,
                parts: msg.parts.map(p => p.id === fcPart.id ? { ...p, status: 'completed', output: toolOutput } as FunctionCallPart : p)
            } : msg);
            
            toolMessages.push({
                id: uuidv4(),
                role: 'tool',
                parts: [{
                    type: 'function-response',
                    id: fcPart.id,
                    call: fcPart.call,
                    output: toolOutput
                } as FunctionResponsePart],
            });
        }
        
        const messagesForNextTurn = [...messagesWithToolUpdates, ...toolMessages];
        setMessages(messagesForNextTurn);

        const secondStream = streamChat(messagesForNextTurn, selectedModel);
        await processStream(secondStream);
      }
    } catch (e: any) {
      setError(e);
        const errorMessage: Message = {
          id: uuidv4(),
          role: 'model',
          parts: [{ type: 'text', text: 'Sorry, something went wrong. Please try again.' }],
        };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false)
    }
  }, [messages, selectedModel, processStream]);

  const copyLastResponse = useCallback(() => {
    const lastModelMessage = messages.findLast(m => m.role === 'model');
    if (lastModelMessage) {
        const textToCopy = lastModelMessage.parts.filter(p => p.type === 'text').map(p => (p as TextPart).text).join('\n');
        if (textToCopy) {
            navigator.clipboard.writeText(textToCopy);
        }
    }
  }, [messages]);

  const reset = useCallback(() => {
    setMessages([
        {
          id: uuidv4(),
          role: 'model',
          parts: [{ type: 'text', text: 'Hello! How can I help you with PrismUI today?' }],
        },
      ]);
      setIsLoading(false);
      setError(null);
  }, []);

  return { messages, isLoading, error, sendMessage, regenerateLastResponse, copyLastResponse, selectedModel, setSelectedModel, reset };
};