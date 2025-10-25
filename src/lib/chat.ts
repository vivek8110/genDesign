import { UIMessagePart } from "ai";
import { ChatMessage, ChatTools, CustomUIDataTypes, Document } from "../types/chat";
import { formatISO } from 'date-fns';
import { ChatSDKError, ErrorCode } from "./errors";
import { DBMessage } from "./db/schema";

export function convertToUIMessages(messages: DBMessage[]): ChatMessage[] {
    return messages.map((message) => ({
        id: message.id,
        role: message.role as 'user' | 'assistant' | 'system',
        parts: message.parts as UIMessagePart<CustomUIDataTypes, ChatTools>[],
        metadata: {
            createdAt: formatISO(message.createdAt),
        },
    }));
}

export function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

export async function fetchWithErrorHandlers(
    input: RequestInfo | URL,
    init?: RequestInit,
) {
    try {
        const response = await fetch(input, init);

        if (!response.ok) {
            try {
                const { code, cause } = await response.json();
                throw new ChatSDKError(code as ErrorCode, cause);
            } catch (jsonError) {
                // If response is not JSON (e.g., HTML error page), create a generic error
                throw new ChatSDKError('offline:chat', `HTTP ${response.status}: ${response.statusText}`);
            }
        }

        return response;
    } catch (error: unknown) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            throw new ChatSDKError('offline:chat');
        }

        throw error;
    }
}

export const fetcher = async (url: string) => {
    const response = await fetch(url);

    if (!response.ok) {
        try {
            const { code, cause } = await response.json();
            throw new ChatSDKError(code as ErrorCode, cause);
        } catch (jsonError) {
            // If response is not JSON (e.g., HTML error page), create a generic error
            throw new ChatSDKError('offline:chat', `HTTP ${response.status}: ${response.statusText}`);
        }
    }

    return response.json();
};

export function getDocumentTimestampByIndex(
    documents: Array<Document>,
    index: number,
) {
    if (!documents) return new Date();
    if (index > documents.length) return new Date();

    return documents[index].createdAt;
}
export function sanitizeText(text: string) {
    return text.replace('<has_function_call>', '');
}
export function getTextFromMessage(message: ChatMessage): string {
    return message.parts
        .filter((part) => part.type === 'text')
        .map((part) => part.text)
        .join('');
}
