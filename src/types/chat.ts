import { z } from 'zod';
import type { InferUITool, LanguageModelUsage, UIMessage } from 'ai';
import type { imageGeneratorTool } from '@/lib/ai/tools/generateImage';
import type { ArtifactKind } from '@/components/chat/AIChat/artifact';
import type { LanguageModelV2Usage } from '@ai-sdk/provider';

export type DataPart = { type: 'append-message'; message: string };

export const messageMetadataSchema = z.object({
    createdAt: z.string(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;

type generateImageTool = InferUITool<ReturnType<typeof imageGeneratorTool>>;

export type ChatTools = {
    generateImage: generateImageTool;
};

export type CustomUIDataTypes = {
    textDelta: string;
    imageDelta: string;
    sheetDelta: string;
    codeDelta: string;
    //   suggestion: Suggestion;
    appendMessage: string;
    id: string;
    title: string;
    kind: ArtifactKind;
    clear: null;
    finish: null;
    usage: LanguageModelUsage;
};

export type ChatMessage = UIMessage<
    MessageMetadata,
    CustomUIDataTypes,
    ChatTools
>;

export interface Attachment {
    name: string;
    url: string;
    contentType: string;
}


export interface DBMessage {
    id: string;
    chatId: string; // Assuming chatId is a string based on the context
    role: 'user' | 'assistant' | 'system';
    parts: any; // Changed to 'any' since UIMessagePart, CustomUIDataTypes, and ChatTools are not defined
    attachments: any; // Added attachments field as per the new structure
    createdAt: string; // Assuming createdAt is a string based on the context
}


export interface Vote {
    chatId: string;
    messageId: string;
    isUpvoted: boolean;
}

export interface Document {
    id: string;
    createdAt: Date; // Assuming ISO string format for date
    title: string;
    content: string;
    kind: 'text' | 'code' | 'image' | 'sheet'; // Enum representation
    userId: string; // Assuming userId is a string
}

export interface Suggestion {
    id: string; // UUID for the suggestion
    documentId: string; // UUID of the associated document
    documentCreatedAt: Date; // Timestamp of when the document was created
    originalText: string; // The original text before suggestion
    suggestedText: string; // The suggested text
    description?: string; // Optional description of the suggestion
    isResolved: boolean; // Indicates if the suggestion has been resolved
    userId: string; // UUID of the user who made the suggestion
    createdAt: Date; // Timestamp of when the suggestion was created
}


export interface Chat {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    name: string;
    description: string;
    visibility: 'private' | 'public';
    userId: string;
    lastContext?: LanguageModelV2Usage
}