import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { generatedImage, chat } from '@/lib/db/schema';
import { desc, eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const chatId = searchParams.get('chatId');

        let query = db
            .select({
                id: generatedImage.id,
                userId: generatedImage.userId,
                chatId: generatedImage.chatId,
                messageId: generatedImage.messageId,
                storagePath: generatedImage.storagePath,
                createdAt: generatedImage.createdAt,
                chatTitle: chat.title,
            })
            .from(generatedImage)
            .leftJoin(chat, eq(generatedImage.chatId, chat.id))
            .where(eq(generatedImage.userId, session.user.id))
            .orderBy(desc(generatedImage.createdAt));

        if (chatId) {
            query = db
                .select({
                    id: generatedImage.id,
                    userId: generatedImage.userId,
                    chatId: generatedImage.chatId,
                    messageId: generatedImage.messageId,
                    storagePath: generatedImage.storagePath,
                    createdAt: generatedImage.createdAt,
                    chatTitle: chat.title,
                })
                .from(generatedImage)
                .leftJoin(chat, eq(generatedImage.chatId, chat.id))
                .where(and(
                    eq(generatedImage.userId, session.user.id),
                    eq(generatedImage.chatId, chatId)
                ))
                .orderBy(desc(generatedImage.createdAt));
        }

        const images = await query;

        // Get public URLs for all images
        const imagesWithUrls = images.map((image) => {
            const { data: { publicUrl } } = supabase.storage
                .from('generated-images')
                .getPublicUrl(image.storagePath);

            return {
                ...image,
                publicUrl
            };
        });

        return NextResponse.json({
            data: imagesWithUrls
        });

    } catch (error) {
        console.error('Error fetching generated images:', error);
        return NextResponse.json(
            { error: 'Failed to fetch images' },
            { status: 500 }
        );
    }
}
