import type { InferSelectModel } from 'drizzle-orm';
import {
    pgTable,
    varchar,
    timestamp,
    json,
    jsonb,
    uuid,
    text,
    primaryKey,
    foreignKey,
    boolean,
    integer,
} from 'drizzle-orm/pg-core';
import type { LanguageModelV2Usage } from '@ai-sdk/provider';

export const users = pgTable('users', {
    id: uuid('id').primaryKey().notNull().defaultRandom(),
    email: varchar('email', { length: 64 }).notNull(),
    fullName: varchar('full_name', { length: 64 }),
    avatarUrl: text('avatar_url'),
    provider: varchar('provider', { length: 64 }).notNull().default('email'),
    creditsBalance: integer('credits_balance').notNull().default(100),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Users = InferSelectModel<typeof users>;

export const chat = pgTable('chat', {
    id: uuid('id').primaryKey().notNull().defaultRandom(),
    createdAt: timestamp('createdAt').notNull(),
    title: text('title').notNull(),
    userId: uuid('userId')
        .notNull()
        .references(() => users.id),
    visibility: varchar('visibility', { enum: ['public', 'private'] })
        .notNull()
        .default('private'),
    lastContext: jsonb('lastContext').$type<LanguageModelV2Usage | null>(),
    agentId: varchar('agentId', { length: 64 }).notNull(),
});

export type Chat = InferSelectModel<typeof chat>;

export const message = pgTable('message', {
    id: uuid('id').primaryKey().notNull().defaultRandom(),
    chatId: uuid('chatId')
        .notNull()
        .references(() => chat.id),
    role: varchar('role').notNull(),
    parts: json('parts').notNull(),
    attachments: json('attachments').notNull(),
    modelId: varchar('modelId', { length: 64 }).notNull(),
    agentId: varchar('agentId', { length: 64 }).notNull(),
    createdAt: timestamp('createdAt').notNull(),
});

export type DBMessage = InferSelectModel<typeof message>;

export const vote = pgTable(
    'vote',
    {
        chatId: uuid('chatId')
            .notNull()
            .references(() => chat.id),
        messageId: uuid('messageId')
            .notNull()
            .references(() => message.id),
        isUpvoted: boolean('isUpvoted').notNull(),
    },
    (table) => {
        return {
            pk: primaryKey({ columns: [table.chatId, table.messageId] }),
        };
    },
);

export type Vote = InferSelectModel<typeof vote>;

export const document = pgTable(
    'document',
    {
        id: uuid('id').notNull().defaultRandom(),
        createdAt: timestamp('createdAt').notNull(),
        title: text('title').notNull(),
        content: text('content'),
        kind: varchar('text', { enum: ['text', 'code', 'image', 'sheet'] })
            .notNull()
            .default('text'),
        userId: uuid('userId')
            .notNull()
            .references(() => users.id),
    },
    (table) => {
        return {
            pk: primaryKey({ columns: [table.id, table.createdAt] }),
        };
    },
);

export type Document = InferSelectModel<typeof document>;

export const suggestion = pgTable(
    'suggestion',
    {
        id: uuid('id').notNull().defaultRandom(),
        documentId: uuid('documentId').notNull(),
        documentCreatedAt: timestamp('documentCreatedAt').notNull(),
        originalText: text('originalText').notNull(),
        suggestedText: text('suggestedText').notNull(),
        description: text('description'),
        isResolved: boolean('isResolved').notNull().default(false),
        userId: uuid('userId')
            .notNull()
            .references(() => users.id),
        createdAt: timestamp('createdAt').notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.id] }),
        documentRef: foreignKey({
            columns: [table.documentId, table.documentCreatedAt],
            foreignColumns: [document.id, document.createdAt],
        }),
    }),
);

export type Suggestion = InferSelectModel<typeof suggestion>;

export const stream = pgTable(
    'stream',
    {
        id: uuid('id').notNull().defaultRandom(),
        chatId: uuid('chatId').notNull(),
        createdAt: timestamp('createdAt').notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.id] }),
        chatRef: foreignKey({
            columns: [table.chatId],
            foreignColumns: [chat.id],
        }),
    }),
);

export type Stream = InferSelectModel<typeof stream>;

export const generatedImage = pgTable(
    'generatedImage',
    {
        id: uuid('id').notNull().defaultRandom(),
        userId: uuid('userId').notNull().references(() => users.id),
        chatId: uuid('chatId')
            .notNull()
            .references(() => chat.id),
        messageId: uuid('messageId')
            .notNull()
            .references(() => message.id),
        storagePath: text('storagePath').notNull(),
        createdAt: timestamp('createdAt').notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.id] }),
        chatRef: foreignKey({
            columns: [table.chatId],
            foreignColumns: [chat.id],
        }),
    }),
);

export type GeneratedImage = InferSelectModel<typeof generatedImage>;

export const generatedVideo = pgTable(
    'generatedVideo',
    {
        id: uuid('id').notNull().defaultRandom(),
        userId: uuid('userId').notNull().references(() => users.id),
        chatId: uuid('chatId')
            .notNull()
            .references(() => chat.id),
        messageId: uuid('messageId')
            .notNull()
            .references(() => message.id),
        storagePath: text('storagePath').notNull(),
        duration: integer('duration'),
        aspectRatio: varchar('aspectRatio', { length: 10 }),
        createdAt: timestamp('createdAt').notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.id] }),
        chatRef: foreignKey({
            columns: [table.chatId],
            foreignColumns: [chat.id],
        }),
    }),
);

export type GeneratedVideo = InferSelectModel<typeof generatedVideo>;

export const presets = pgTable('presets', {
    id: uuid('id').primaryKey().notNull().defaultRandom(),
    name: text('name').notNull(),
    prompt: text('prompt').notNull(),
    referenceImageUrl: text('referenceImageUrl').notNull(),
    agentId: varchar('agentId', { length: 64 }).notNull(),
    isActive: boolean('isActive').notNull().default(true),
});

export type Presets = InferSelectModel<typeof presets>;
