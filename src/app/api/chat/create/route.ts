import {
    createStreamId,
    saveChat,
    saveMessages,
} from '@/lib/db/queries';
import { generateTitleFromUserMessage } from '@/actions/chat';
import { postRequestBodySchema, type PostRequestBody } from '../schema';
import { NextResponse } from 'next/server';
import { ChatSDKError } from '@/lib/errors';
import type { ChatMessage } from '@/types/chat';
import { createClient } from '@/lib/supabase/server';
import { generateUUID } from '@/lib/chat';

export const maxDuration = 60;

export async function POST(request: Request) {
    let requestBody: PostRequestBody;

    try {
        const json = await request.json();
        console.log("🚀 ~ POST ~ json:", json)
        requestBody = postRequestBodySchema.parse(json);
    } catch (_) {
        return new ChatSDKError('bad_request:api').toResponse();
    }

    try {
        const {
            id,
            message,
            selectedChatModel,
            selectedAgentId,
            selectedVisibilityType,
        }: {
            id: string;
            message: ChatMessage;
            selectedChatModel: string;
            selectedAgentId: string;
            selectedVisibilityType: 'private' | 'public';
        } = requestBody;

        const supabase = await createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.user) {
            return new ChatSDKError('unauthorized:chat').toResponse();
        }

        const title = await generateTitleFromUserMessage({ message });
        console.log("🚀 ~ POST ~ title:", title)

        await saveChat({
            id,
            userId: session.user.id,
            title,
            visibility: selectedVisibilityType,
            agentId: selectedAgentId,
        });


        const streamId = generateUUID();
       const streamIdData = await createStreamId({ streamId, chatId: id });
       console.log("🚀 ~ POST ~ streamIdData:", streamIdData)

        return NextResponse.json({ id, streamId });
    } catch (error) {
        console.log("🚀 ~ POST ~ error:", error)
        if (error instanceof ChatSDKError) {
            return error.toResponse();
        }

        console.error('Unhandled error in chat API:', error);
        return new ChatSDKError('offline:chat').toResponse();
    }
}