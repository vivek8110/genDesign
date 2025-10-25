CREATE TABLE "generatedImage" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"chatId" uuid NOT NULL,
	"messageId" uuid NOT NULL,
	"storagePath" text NOT NULL,
	"createdAt" timestamp NOT NULL,
	CONSTRAINT "generatedImage_id_pk" PRIMARY KEY("id")
);
--> statement-breakpoint
ALTER TABLE "suggestion" DROP CONSTRAINT "suggestion_documentId_fk";
--> statement-breakpoint
ALTER TABLE "generatedImage" ADD CONSTRAINT "generatedImage_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generatedImage" ADD CONSTRAINT "generatedImage_chatId_chat_id_fk" FOREIGN KEY ("chatId") REFERENCES "public"."chat"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generatedImage" ADD CONSTRAINT "generatedImage_messageId_message_id_fk" FOREIGN KEY ("messageId") REFERENCES "public"."message"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestion" ADD CONSTRAINT "suggestion_documentId_documentCreatedAt_document_id_createdAt_fk" FOREIGN KEY ("documentId","documentCreatedAt") REFERENCES "public"."document"("id","createdAt") ON DELETE no action ON UPDATE no action;