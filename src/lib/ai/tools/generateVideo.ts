import { tool } from 'ai';
import { z } from 'zod';
import Replicate from 'replicate';
import { createClient } from '@/lib/supabase/server';
import { generateUUID } from '@/lib/chat';
import { db } from '@/lib/db';
import { generatedVideo } from '@/lib/db/schema';



const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
if (!REPLICATE_API_TOKEN) {
  throw new Error('REPLICATE_API_TOKEN environment variable is not set');
}

// Video generation using Replicate's Pixverse v4 API
async function generateVideo(
  prompt: string,
  aspectRatio: '16:9' | '9:16' | '1:1' = '16:9',
  resolution: '540p' | '720p' | '1080p' = '720p'
) {
  console.info('[VideoGen] Generating video with prompt:', prompt);

  try {
    const replicate = new Replicate({auth: REPLICATE_API_TOKEN});

    // Map resolution to Pixverse format
    const pixverseResolution ='480p';
    // const pixverseResolution = resolution === '540p' ? '540p' : resolution === '720p' ? '720p' : '1080p';
    
    // Map aspect ratio to Pixverse format
    const pixverseAspectRatio = aspectRatio === '16:9' ? '16:9' : aspectRatio === '9:16' ? '9:16' : '1:1';

    console.log('Submitting video generation request to Pixverse v4...', {
      prompt,
      aspectRatio: pixverseAspectRatio,
      resolution: pixverseResolution
    });

    // Generate video using Pixverse v4
    const output = await replicate.run(
      "bytedance/seedance-1-lite",
      {
        input: {
          prompt: prompt,
          aspect_ratio: pixverseAspectRatio,
          resolution: pixverseResolution,
          duration: 5, // Pixverse supports 5s or 8s videos
        }
      }
    );

    console.log('Video generation completed:', output);
    console.log("🚀 ~ generateVideo ~ output:", output)


    const videoUrl = await (output as any).url()
    console.log('Fetching video from:', videoUrl);

    // Fetch the generated video
    const response = await fetch(videoUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch video: ${response.status} ${response.statusText}`);
    }

    const videoBlob = await response.blob();

    return {
      blob: videoBlob,
      url: videoUrl,
    };
  } catch (error) {
    console.error('[VideoGen] Error generating video:', error);
    throw error;
  }
}

export const videoGeneratorTool = ({
  selectedChatModel,
  chatId,
  messageId,
}: {
  selectedChatModel?: string;
  chatId: string;
  messageId: string;
}) =>
  tool({
    description:
      'Generate a video based on a text prompt using Pixverse v4 via Replicate. Creates high-quality 5-second videos from detailed text descriptions.',
    inputSchema: z.object({
      prompt: z.string().describe('Detailed description of the video to generate'),
      aspectRatio: z
        .enum(['16:9', '9:16', '1:1'])
        .optional()
        .default('16:9')
        .describe('Aspect ratio of the video (default: 16:9)'),
      resolution: z
        .enum(['540p', '720p', '1080p'])
        .optional()
        .default('720p')
        .describe('Resolution of the video (default: 720p)'),
    }),
    execute: async ({ prompt, aspectRatio = '16:9', resolution = '720p' }) => {
      console.log('[VideoGen] Generating video with prompt:', prompt);
      
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          console.error('[VideoGen] User not found');
          return { error: 'User not found' };
        }

        // Generate video using Pixverse v4 via Replicate
        const { blob, url } = await generateVideo(prompt, aspectRatio, resolution);
        console.log('[VideoGen] ✅ Video generated successfully:', { url, aspectRatio, resolution });

        const filename = generateUUID();
        const filePath = `${user.id}/${chatId}/${messageId}/${filename}.mp4`;

        // Upload to Supabase storage
        const { error: uploadError } = await supabase.storage
          .from('generated-videos')
          .upload(filePath, blob, {
            upsert: true,
            contentType: 'video/mp4',
          });

        if (uploadError) {
          console.error('[VideoGen] Upload failed:', uploadError);
          return { error: `Upload failed: ${uploadError.message}` };
        }

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from('generated-videos').getPublicUrl(filePath);
        const values={
          userId: user.id,
          chatId: chatId,
          messageId: messageId,
          storagePath: filePath,
          aspectRatio: aspectRatio,
          createdAt: new Date(),
        }
        // Store in database
        await db.insert(generatedVideo).values({
          userId: user.id,
          chatId: chatId,
          messageId: messageId,
          storagePath: filePath,
          aspectRatio: aspectRatio,
          createdAt: new Date(),
        });

        console.log('[VideoGen] ✅ Video saved successfully:', publicUrl);
        return {
          publicUrl: publicUrl,
          aspectRatio: aspectRatio,
          resolution: resolution,
        };
      } catch (error) {
        console.error('[VideoGen] Video generation error:', error);
        if (error instanceof Error) {
          return { error: error.message };
        }
        return { error: 'Video generation failed' };
      }
    },
  });
