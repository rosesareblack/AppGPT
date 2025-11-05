// types.ts

export type MessageRole = 'user' | 'model' | 'tool';

export type GeminiModel = 'gemini-2.5-pro' | 'gemini-2.5-flash';

// A single part of a message content.
export interface TextPart {
  type: 'text';
  text: string;
}

export interface FunctionCallPart {
  type: 'function-call';
  id: string; // Unique ID for this tool call
  call: {
    name: string;
    args: Record<string, any>;
  };
  output?: Record<string, any> | string;
  status: 'running' | 'completed' | 'error';
}

export interface FunctionResponsePart {
    type: 'function-response';
    id: string; // Corresponds to the FunctionCallPart id
    call: {
      name: string;
      args: Record<string, any>;
    };
    output: Record<string, any> | string;
}


export type Part = TextPart | FunctionCallPart | FunctionResponsePart;

// Grounding types
export interface GroundingChunkWeb {
    uri: string;
    title: string;
}

export interface GroundingChunk {
    web: GroundingChunkWeb;
}

export interface GroundingMetadata {
    groundingChunks: GroundingChunk[];
}


// A complete message in the chat history
export interface Message {
  id: string;
  role: MessageRole;
  parts: Part[];
  // Optional metadata from Gemini
  groundingMetadata?: GroundingMetadata;
  reasoning?: {
    text: string;
    duration: number;
  };
}