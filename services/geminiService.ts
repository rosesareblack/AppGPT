// services/geminiService.ts

import { GoogleGenAI, GenerateContentResponse, Content, Part as GeminiPart, FunctionDeclaration, Type } from "@google/genai";
import { Message, GeminiModel, FunctionCallPart, FunctionResponsePart } from '../types';

// Fix: Initialize GoogleGenAI with named apiKey parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const systemInstruction = `You are an expert in PrismUI, a component library built on shadcn/ui, Framer Motion, and Tailwind CSS. Your goal is to help users by providing information, code examples, and guidance on how to use PrismUI components. You can also search the web for up-to-date information.

- When asked for code, provide a single, complete, and copy-pastable code block.
- For visual components, use the 'display_component_preview' tool to show a live preview. The tool takes 'component_name' and 'html_content' as arguments.
- The 'html_content' should be a self-contained HTML document with Tailwind CSS loaded via a CDN script tag. Include any necessary JS for interactivity.
- When you use 'display_component_preview', also provide the code for the component in a separate code block in your text response so the user can see both the preview and the code.
- If Google Search is used to answer a question, you MUST cite your sources.
- If the user's request is ambiguous, ask for clarification.
- Be friendly, helpful, and concise.`;


const displayComponentPreview: FunctionDeclaration = {
    name: 'display_component_preview',
    description: 'Displays a live preview of a PrismUI component in an iframe. Use this to show visual examples.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            component_name: {
                type: Type.STRING,
                description: 'The name of the component, e.g., "Hero Section 01".',
            },
            html_content: {
                type: Type.STRING,
                description: 'A complete, self-contained HTML string with Tailwind CSS to render the component.',
            },
        },
        required: ['component_name', 'html_content'],
    },
};

const mapMessagesToContent = (messages: Message[]): Content[] => {
    return messages.map(msg => {
        const role = msg.role === 'tool' ? 'function' : msg.role;
        const parts: GeminiPart[] = msg.parts.flatMap((part) => {
            if (part.type === 'text') return { text: part.text };
            if (part.type === 'function-call' && msg.role === 'model') return { functionCall: (part as FunctionCallPart).call };
            if (part.type === 'function-response' && msg.role === 'tool') {
                const frPart = part as FunctionResponsePart;
                return { functionResponse: { name: frPart.call.name, response: { result: frPart.output } } };
            }
            return null;
        }).filter((p): p is GeminiPart => p !== null);
        return { role, parts };
    }).filter(c => c.parts.length > 0);
};

export async function* streamChat(messages: Message[], model: GeminiModel) {
    const contents = mapMessagesToContent(messages);
    
    // Fix: Use the modern generateContentStream API.
    const responseStream = await ai.models.generateContentStream({
        model: model,
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
            tools: [{ functionDeclarations: [displayComponentPreview] }, { googleSearch: {} }],
        },
    });

    for await (const chunk of responseStream) {
        yield chunk as GenerateContentResponse;
    }
}