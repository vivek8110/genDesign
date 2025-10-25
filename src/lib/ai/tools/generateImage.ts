import { experimental_generateImage, tool } from 'ai';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { generateUUID } from '@/lib/chat';
import { db } from '@/lib/db';
import { generatedImage } from '@/lib/db/schema';
import { getImageModel } from '@/lib/ai/provider-config';

export const imageGeneratorTool = ({ selectedChatModel, chatId, messageId }: {
  selectedChatModel: string,
  chatId: string,
  messageId: string
}) => tool({
  description: '',
  inputSchema: z.object({
    prompt: z.string(),
  }),
  execute: async ({ prompt }) => {

    console.log('prompt', prompt);
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) {
      return { error: 'User not found' };
    }

    try {
      const { image } = await experimental_generateImage({
        model: getImageModel("dall-e-3"),
        // model: getImageModel(selectedChatModel),
        prompt: JSON.stringify(prompt),
      });
      const buffer = Buffer.from(image.base64, 'base64');

      const filename = generateUUID();
      const { user } = session;
      const filePath = `${user.id}/${chatId}/${messageId}/${filename}.png`;

      const { error: uploadError } = await supabase.storage
        .from('generated-images')
        .upload(filePath, buffer, {
          upsert: true,
          contentType: 'image/png',
        });

      if (uploadError) {
        return { error: uploadError.message };
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('generated-images').getPublicUrl(filePath);

      //store it in db
      await db.insert(generatedImage).values({
        userId: user.id,
        chatId: chatId,
        messageId: messageId,
        storagePath: filePath,
        createdAt: new Date(),
      });

      return {
        publicUrl: publicUrl,
      };
    } catch (error) {
      return { error: 'Upload failed' };
    }
  },
});
