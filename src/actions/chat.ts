'use server';
import { myProvider } from '@/lib/ai/provider-config';
import { db } from '@/lib/db';
import { chat, message } from '@/lib/db/schema';
import { ChatSDKError } from '@/lib/errors';
import { createClient } from '@/lib/supabase/server';
import { generateText, UIMessage } from 'ai';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

export async function getChatById({ id }: { id: string }) {
    try {
        const [selectedChat] = await db.select().from(chat).where(eq(chat.id, id));
        if (!selectedChat) {
            return null;
        }

        return selectedChat;
    } catch (error) {
        return null;
    }
}


export async function saveChatModelAsCookie(model: string) {
    const cookieStore = await cookies();
    cookieStore.set('chat-model', model);
}
export async function saveAgentModelAsCookie(agent: string) {
    const cookieStore = await cookies();
    cookieStore.set('agent', agent);
}

export async function deleteMessagesByChatIdAfterTimestamp({
    chatId,
    timestamp,
}: {
    chatId: string;
    timestamp: Date;
}) {
    try {
        const supabase = await createClient();
        const { data: messagesToDelete, error } = await supabase
            .from('chats')
            .select('*')
            .eq('id', chatId)
            .gte('created_at', timestamp);

        const messageIds = messagesToDelete?.map((message) => message.id);

        if (messageIds?.length && messageIds.length > 0) {
            await supabase
                .from('chats')
                .delete()
                .eq('id', chatId)
                .in('id', messageIds);
        }
    } catch (error) {
        throw new ChatSDKError(
            'bad_request:database',
            'Failed to delete messages by chat id after timestamp',
        );
    }
}

export async function getMessageById({ id }: { id: string }) {
    try {
        return await db.select().from(message).where(eq(message.id, id));
    } catch (error) {
        throw new ChatSDKError(
            'bad_request:database',
            'Failed to get message by id',
        );
    }
}

export async function deleteTrailingMessages({ id }: { id: string }) {
    const [message] = await getMessageById({ id });

    await deleteMessagesByChatIdAfterTimestamp({
        chatId: message.chatId,
        timestamp: message.createdAt,
    });
}

export async function generateTitleFromUserMessage({
    message,
}: {
    message: UIMessage;
}) {
    const { text: title } = await generateText({
        model: myProvider.languageModel('gpt-4o-mini'),
        system: `\n
      - you will generate a short title based on the first message a user begins a conversation with
      - The title must be 3–4 words maximum
      - the title should capture the main idea, not be a full summary
      - do not use quotes or colons`,
        prompt: JSON.stringify(message),
    });

    return title;
}