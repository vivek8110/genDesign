import { NextResponse } from 'next/server';
import { getPublicProjectsWithImages } from '@/lib/db/queries';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    // Parse query parameters for pagination
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // Validate pagination parameters
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { data: null, error: 'Limit must be between 1 and 100' },
        { status: 400 }
      );
    }

    if (offset < 0) {
      return NextResponse.json(
        { data: null, error: 'Offset must be non-negative' },
        { status: 400 }
      );
    }

    // Fetch public projects with images from database
    const publicChats = await getPublicProjectsWithImages({ limit, offset });

    // Create Supabase client to generate public URLs
    const supabase = await createClient();

    // Transform the data to include public URLs for images
    const chatsWithPublicUrls = publicChats.map((chat) => {
      const imagesWithUrls = chat.images.map((image) => {
        const { data } = supabase.storage
          .from('generated-images')
          .getPublicUrl(image.storagePath);

        return {
          id: image.id,
          storagePath: image.storagePath,
          createdAt: image.createdAt,
          publicUrl: data.publicUrl,
        };
      });

      return {
        id: chat.id,
        title: chat.title,
        createdAt: chat.createdAt,
        userId: chat.userId,
        agentId: chat.agentId,
        visibility: chat.visibility,
        userEmail: chat.userEmail,
        userFullName: chat.userFullName,
        userAvatarUrl: chat.userAvatarUrl,
        images: imagesWithUrls,
      };
    });

    return NextResponse.json({ data: chatsWithPublicUrls }, { status: 200 });
  } catch (error) {
    console.error('Error fetching public chats:', error);
    return NextResponse.json(
      { data: null, error: 'Failed to fetch public chats' },
      { status: 500 }
    );
  }
}
