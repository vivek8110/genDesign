import 'server-only';

import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  type SQL,
} from 'drizzle-orm';

import {
  users,
  chat,
  type Users,
  document,
  type Suggestion,
  suggestion,
  message,
  vote,
  type DBMessage,
  type Chat,
  stream,
  presets,
  generatedImage,
  generatedVideo,
} from './schema';
import { db } from './index';
import type { ArtifactKind } from '@/components/chat/AIChat/artifact';
import { generateUUID } from '@/lib/chat';
import { ChatSDKError } from '../errors';
import type { LanguageModelV2Usage } from '@ai-sdk/provider';
import { createClient } from '@/lib/supabase/server';

// Optionally, if not using email/pass login, you can
// use the Drizzle adapter for Auth.js / NextAuth
// https://authjs.dev/reference/adapter/drizzle

export async function getUser(email: string): Promise<Array<Users>> {
  try {
    return await db.select().from(users).where(eq(users.email, email));
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get user by email',
    );
  }
}

// export async function createUser(email: string, password: string) {
//   const hashedPassword = generateHashedPassword(password);

//   try {
//     return await db.insert(users).values({ email, password: hashedPassword });
//   } catch (error) {
//     throw new ChatSDKError('bad_request:database', 'Failed to create user');
//   }
// }

// export async function createGuestUser() {
//   const email = `guest-${Date.now()}`;
//   const password = generateHashedPassword(generateUUID());

//   try {
//     return await db.insert(user).values({ email, password }).returning({
//       id: user.id,
//       email: user.email,
//     });
//   } catch (error) {
//     throw new ChatSDKError(
//       'bad_request:database',
//       'Failed to create guest user',
//     );
//   }
// }

export async function saveChat({
  id,
  userId,
  title,
  visibility,
  agentId,
}: {
  id: string;
  userId: string;
  title: string;
  visibility: 'private' | 'public';
  agentId: string;
}) {
  try {
    return await db.insert(chat).values({
      id,
      createdAt: new Date(),
      userId,
      title,
      visibility,
      agentId,
    });
  } catch (error) {
    console.log('Failed to save chat', error);
    throw new ChatSDKError('bad_request:database', 'Failed to save chat');
  }
}

export async function deleteChatById({ id }: { id: string }) {
  try {
    await db.delete(vote).where(eq(vote.chatId, id));
    await db.delete(message).where(eq(message.chatId, id));
    await db.delete(stream).where(eq(stream.chatId, id));

    const [chatsDeleted] = await db
      .delete(chat)
      .where(eq(chat.id, id))
      .returning();
    return chatsDeleted;
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to delete chat by id',
    );
  }
}

export async function getChatsByUserId({
  id,
  limit,
  startingAfter,
  endingBefore,
}: {
  id: string;
  limit: number;
  startingAfter: string | null;
  endingBefore: string | null;
}) {
  try {
    const extendedLimit = limit + 1;

    const query = (whereCondition?: SQL<any>) =>
      db
        .select()
        .from(chat)
        .where(
          whereCondition
            ? and(whereCondition, eq(chat.userId, id))
            : eq(chat.userId, id),
        )
        .orderBy(desc(chat.createdAt))
        .limit(extendedLimit);

    let filteredChats: Array<Chat> = [];

    if (startingAfter) {
      const [selectedChat] = await db
        .select()
        .from(chat)
        .where(eq(chat.id, startingAfter))
        .limit(1);

      if (!selectedChat) {
        throw new ChatSDKError(
          'not_found:database',
          `Chat with id ${startingAfter} not found`,
        );
      }

      filteredChats = await query(gt(chat.createdAt, selectedChat.createdAt));
    } else if (endingBefore) {
      const [selectedChat] = await db
        .select()
        .from(chat)
        .where(eq(chat.id, endingBefore))
        .limit(1);

      if (!selectedChat) {
        throw new ChatSDKError(
          'not_found:database',
          `Chat with id ${endingBefore} not found`,
        );
      }

      filteredChats = await query(lt(chat.createdAt, selectedChat.createdAt));
    } else {
      filteredChats = await query();
    }

    const hasMore = filteredChats.length > limit;

    return {
      chats: hasMore ? filteredChats.slice(0, limit) : filteredChats,
      hasMore,
    };
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get chats by user id',
    );
  }
}

export async function getChatById({ id }: { id: string }) {
  try {
    const [selectedChat] = await db.select().from(chat).where(eq(chat.id, id));
    if (!selectedChat) {
      return null;
    }

    return selectedChat;
  } catch (error) {
    throw new ChatSDKError('bad_request:database', 'Failed to get chat by id');
  }
}

export async function saveMessages({
  messages,
}: {
  messages: Array<DBMessage>;
}) {
  try {
    return await db.insert(message).values(messages);
  } catch (error) {
    throw new ChatSDKError('bad_request:database', 'Failed to save messages');
  }
}

export async function getMessagesByChatId({ id }: { id: string }) {
  try {
    const messages = await db
      .select()
      .from(message)
      .where(eq(message.chatId, id))
      .orderBy(asc(message.createdAt));

    // Create Supabase client to get public URLs
    const supabase = await createClient();

    // Get images and videos for each message
    const messagesWithMedia = await Promise.all(
      messages.map(async (message) => {
        const images = await db
          .select({
            id: generatedImage.id,
            storagePath: generatedImage.storagePath,
            createdAt: generatedImage.createdAt,
          })
          .from(generatedImage)
          .where(eq(generatedImage.messageId, message.id))
          .orderBy(desc(generatedImage.createdAt));

        const videos = await db
          .select({
            id: generatedVideo.id,
            storagePath: generatedVideo.storagePath,
            aspectRatio: generatedVideo.aspectRatio,
            duration: generatedVideo.duration,
            createdAt: generatedVideo.createdAt,
          })
          .from(generatedVideo)
          .where(eq(generatedVideo.messageId, message.id))
          .orderBy(desc(generatedVideo.createdAt));

        // Convert storage paths to public URLs
        const imagesWithUrls = images.map(image => {
          const { data } = supabase.storage
            .from('generated-images')
            .getPublicUrl(image.storagePath);
          
          return {
            ...image,
            publicUrl: data.publicUrl,
            type: 'image' as const,
          };
        });

        const videosWithUrls = videos.map(video => {
          const { data } = supabase.storage
            .from('generated-videos')
            .getPublicUrl(video.storagePath);
          
          return {
            ...video,
            publicUrl: data.publicUrl,
            type: 'video' as const,
          };
        });
        console.log("🚀 ~ getMessagesByChatId ~ videosWithUrls:", videosWithUrls)

        // Combine and sort by creation date
        const media = [...imagesWithUrls, ...videosWithUrls].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return {
          ...message,
          images: imagesWithUrls,
          videos: videosWithUrls,
          media: media,
        };
      })
    );

    return messagesWithMedia;
  } catch (error) {
    console.log('Failed to get messages by chat id', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get messages by chat id',
    );
  }
}

export async function voteMessage({
  chatId,
  messageId,
  type,
}: {
  chatId: string;
  messageId: string;
  type: 'up' | 'down';
}) {
  try {
    const [existingVote] = await db
      .select()
      .from(vote)
      .where(and(eq(vote.messageId, messageId)));

    if (existingVote) {
      return await db
        .update(vote)
        .set({ isUpvoted: type === 'up' })
        .where(and(eq(vote.messageId, messageId), eq(vote.chatId, chatId)));
    }
    return await db.insert(vote).values({
      chatId,
      messageId,
      isUpvoted: type === 'up',
    });
  } catch (error) {
    throw new ChatSDKError('bad_request:database', 'Failed to vote message');
  }
}

export async function getVotesByChatId({ id }: { id: string }) {
  try {
    return await db.select().from(vote).where(eq(vote.chatId, id));
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get votes by chat id',
    );
  }
}

export async function saveDocument({
  id,
  title,
  kind,
  content,
  userId,
}: {
  id: string;
  title: string;
  kind: ArtifactKind;
  content: string;
  userId: string;
}) {
  try {
    return await db
      .insert(document)
      .values({
        id,
        title,
        kind,
        content,
        userId,
        createdAt: new Date(),
      })
      .returning();
  } catch (error) {
    throw new ChatSDKError('bad_request:database', 'Failed to save document');
  }
}

export async function getDocumentsById({ id }: { id: string }) {
  try {
    const documents = await db
      .select()
      .from(document)
      .where(eq(document.id, id))
      .orderBy(asc(document.createdAt));

    return documents;
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get documents by id',
    );
  }
}

export async function getDocumentById({ id }: { id: string }) {
  try {
    const [selectedDocument] = await db
      .select()
      .from(document)
      .where(eq(document.id, id))
      .orderBy(desc(document.createdAt));

    return selectedDocument;
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get document by id',
    );
  }
}

export async function deleteDocumentsByIdAfterTimestamp({
  id,
  timestamp,
}: {
  id: string;
  timestamp: Date;
}) {
  try {
    await db
      .delete(suggestion)
      .where(
        and(
          eq(suggestion.documentId, id),
          gt(suggestion.documentCreatedAt, timestamp),
        ),
      );

    return await db
      .delete(document)
      .where(and(eq(document.id, id), gt(document.createdAt, timestamp)))
      .returning();
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to delete documents by id after timestamp',
    );
  }
}

export async function saveSuggestions({
  suggestions,
}: {
  suggestions: Array<Suggestion>;
}) {
  try {
    return await db.insert(suggestion).values(suggestions);
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to save suggestions',
    );
  }
}

export async function getSuggestionsByDocumentId({
  documentId,
}: {
  documentId: string;
}) {
  try {
    return await db
      .select()
      .from(suggestion)
      .where(and(eq(suggestion.documentId, documentId)));
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get suggestions by document id',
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

export async function deleteMessagesByChatIdAfterTimestamp({
  chatId,
  timestamp,
}: {
  chatId: string;
  timestamp: Date;
}) {
  try {
    const messagesToDelete = await db
      .select({ id: message.id })
      .from(message)
      .where(
        and(eq(message.chatId, chatId), gte(message.createdAt, timestamp)),
      );

    const messageIds = messagesToDelete.map((message) => message.id);

    if (messageIds.length > 0) {
      await db
        .delete(vote)
        .where(
          and(eq(vote.chatId, chatId), inArray(vote.messageId, messageIds)),
        );

      return await db
        .delete(message)
        .where(
          and(eq(message.chatId, chatId), inArray(message.id, messageIds)),
        );
    }
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to delete messages by chat id after timestamp',
    );
  }
}

export async function updateChatVisiblityById({
  chatId,
  visibility,
}: {
  chatId: string;
  visibility: 'private' | 'public';
}) {
  try {
    return await db.update(chat).set({ visibility }).where(eq(chat.id, chatId));
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to update chat visibility by id',
    );
  }
}

export async function updateChatLastContextById({
  chatId,
  context,
}: {
  chatId: string;
  // Store raw LanguageModelUsage to keep it simple
  context: LanguageModelV2Usage;
}) {
  try {
    return await db
      .update(chat)
      .set({ lastContext: context })
      .where(eq(chat.id, chatId));
  } catch (error) {
    console.warn('Failed to update lastContext for chat', chatId, error);
    return;
  }
}

export async function getMessageCountByUserId({
  id,
  differenceInHours,
}: {
  id: string;
  differenceInHours: number;
}) {
  console.log('id-------------', id);
  try {
    const twentyFourHoursAgo = new Date(
      Date.now() - differenceInHours * 60 * 60 * 1000,
    );

    const [stats] = await db
      .select({ count: count(message.id) })
      .from(message)
      .innerJoin(chat, eq(message.chatId, chat.id))
      .where(
        and(
          eq(chat.userId, id),
          gte(message.createdAt, twentyFourHoursAgo),
          eq(message.role, 'user'),
        ),
      )
      .execute();

    return stats?.count ?? 0;
  } catch (error) {
    console.log('Failed to get message count by user id', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get message count by user id',
    );
  }
}

export async function createStreamId({
  streamId,
  chatId,
}: {
  streamId: string;
  chatId: string;
}) {
  try {
    await db
      .insert(stream)
      .values({ id: streamId, chatId, createdAt: new Date() });
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to create stream id',
    );
  }
}

export async function getStreamIdsByChatId({ chatId }: { chatId: string }) {
  try {
    const streamIds = await db
      .select({ id: stream.id })
      .from(stream)
      .where(eq(stream.chatId, chatId))
      .orderBy(asc(stream.createdAt))
      .execute();

    return streamIds.map(({ id }) => id);
  } catch (error) {
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to get stream ids by chat id',
    );
  }
}

export async function getPresets() {
  try {
    const presetsData = await db.select().from(presets);
    return presetsData;
  } catch (error) {
    console.error('Error fetching presets:', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to fetch presets',
    );
  }
}

export async function getProjectsByUserId(userId: string) {
  try {
    // Get projects with their images and videos from generatedImages and generatedVideo tables
    const projectsData = await db
      .select({
        id: chat.id,
        title: chat.title,
        createdAt: chat.createdAt,
        userId: chat.userId,
        visibility: chat.visibility,
        agentId: chat.agentId,
      })
      .from(chat)
      .where(eq(chat.userId, userId))
      .orderBy(desc(chat.createdAt))
      .limit(10);

    // Create Supabase client to get public URLs
    const supabase = await createClient();

    // Get images and videos for each project
    const projectsWithMedia = await Promise.all(
      projectsData.map(async (project) => {
        const imagesData = await db
          .select({
            id: generatedImage.id,
            storagePath: generatedImage.storagePath,
            createdAt: generatedImage.createdAt,
          })
          .from(generatedImage)
          .where(
            and(
              eq(generatedImage.chatId, project.id),
              eq(generatedImage.userId, userId)
            )
          )
          .orderBy(desc(generatedImage.createdAt))
          .limit(4); // Max 4 images per project

        const videosData = await db
          .select({
            id: generatedVideo.id,
            storagePath: generatedVideo.storagePath,
            aspectRatio: generatedVideo.aspectRatio,
            duration: generatedVideo.duration,
            createdAt: generatedVideo.createdAt,
          })
          .from(generatedVideo)
          .where(
            and(
              eq(generatedVideo.chatId, project.id),
              eq(generatedVideo.userId, userId)
            )
          )
          .orderBy(desc(generatedVideo.createdAt))
          .limit(2); // Max 2 videos per project

        // Convert storage paths to public URLs
        const images = imagesData.map(image => {
          const { data } = supabase.storage
            .from('generated-images')
            .getPublicUrl(image.storagePath);
          
          return {
            id: image.id,
            storagePath: image.storagePath,
            publicUrl: data.publicUrl,
            createdAt: image.createdAt,
            type: 'image' as const,
          };
        });

        const videos = videosData.map(video => {
          const { data } = supabase.storage
            .from('generated-videos')
            .getPublicUrl(video.storagePath);
          
          return {
            id: video.id,
            storagePath: video.storagePath,
            publicUrl: data.publicUrl,
            aspectRatio: video.aspectRatio,
            duration: video.duration,
            createdAt: video.createdAt,
            type: 'video' as const,
          };
        });

        // Combine and sort by creation date
        const media = [...images, ...videos].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return {
          ...project,
          updatedAt: project.createdAt, // Use createdAt as updatedAt since updatedAt doesn't exist in schema
          images: images,
          videos: videos,
          media: media,
          imageCount: images.length,
          videoCount: videos.length,
        };
      })
    );

    return projectsWithMedia;
  } catch (error) {
    console.error('Error fetching projects by userId:', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to fetch projects',
    );
  }
}

export async function getPublicProjects({ limit = 20, offset = 0 }: { limit?: number; offset?: number } = {}) {
  try {
    const projectsData = await db
      .select()
      .from(chat)
      .where(eq(chat.visibility, 'public'))
      .orderBy(desc(chat.createdAt))
      .limit(limit)
      .offset(offset);
    return projectsData;
  } catch (error) {
    console.error('Error fetching public projects:', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to fetch public projects',
    );
  }
}

export async function getPublicProjectsWithImages({ limit = 20, offset = 0 }: { limit?: number; offset?: number } = {}) {
  try {
    // First, get public chats with user information
    const publicChats = await db
      .select({
        id: chat.id,
        title: chat.title,
        createdAt: chat.createdAt,
        userId: chat.userId,
        agentId: chat.agentId,
        visibility: chat.visibility,
        userEmail: users.email,
        userFullName: users.fullName,
        userAvatarUrl: users.avatarUrl,
      })
      .from(chat)
      .innerJoin(users, eq(chat.userId, users.id))
      .where(eq(chat.visibility, 'public'))
      .orderBy(desc(chat.createdAt))
      .limit(limit)
      .offset(offset);

    // Create Supabase client to get public URLs
    const supabase = await createClient();

    // For each chat, get the generated images and videos
    const projectsWithMedia = await Promise.all(
      publicChats.map(async (project) => {
        const images = await db
          .select({
            id: generatedImage.id,
            storagePath: generatedImage.storagePath,
            createdAt: generatedImage.createdAt,
          })
          .from(generatedImage)
          .where(eq(generatedImage.chatId, project.id))
          .orderBy(desc(generatedImage.createdAt))
          .limit(5); // Get up to 5 images per project

        const videos = await db
          .select({
            id: generatedVideo.id,
            storagePath: generatedVideo.storagePath,
            aspectRatio: generatedVideo.aspectRatio,
            duration: generatedVideo.duration,
            createdAt: generatedVideo.createdAt,
          })
          .from(generatedVideo)
          .where(eq(generatedVideo.chatId, project.id))
          .orderBy(desc(generatedVideo.createdAt))
          .limit(3); // Get up to 3 videos per project

        // Convert storage paths to public URLs
        const imagesWithUrls = images.map(image => {
          const { data } = supabase.storage
            .from('generated-images')
            .getPublicUrl(image.storagePath);
          
          return {
            ...image,
            publicUrl: data.publicUrl,
            type: 'image' as const,
          };
        });

        const videosWithUrls = videos.map(video => {
          const { data } = supabase.storage
            .from('generated-videos')
            .getPublicUrl(video.storagePath);
          
          return {
            ...video,
            publicUrl: data.publicUrl,
            type: 'video' as const,
          };
        });

        // Combine and sort by creation date
        const media = [...imagesWithUrls, ...videosWithUrls].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        return {
          ...project,
          images: imagesWithUrls,
          videos: videosWithUrls,
          media: media,
        };
      })
    );

    return projectsWithMedia;
  } catch (error) {
    console.error('Error fetching public projects with images:', error);
    throw new ChatSDKError(
      'bad_request:database',
      'Failed to fetch public projects with images',
    );
  }
}