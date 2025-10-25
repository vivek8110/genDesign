CREATE TABLE "generatedVideo" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"chatId" uuid NOT NULL,
	"messageId" uuid NOT NULL,
	"storagePath" text NOT NULL,
	"duration" integer,
	"aspectRatio" varchar(10),
	"createdAt" timestamp NOT NULL,
	CONSTRAINT "generatedVideo_id_pk" PRIMARY KEY("id")
);
--> statement-breakpoint
ALTER TABLE "generatedVideo" ADD CONSTRAINT "generatedVideo_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generatedVideo" ADD CONSTRAINT "generatedVideo_chatId_chat_id_fk" FOREIGN KEY ("chatId") REFERENCES "public"."chat"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generatedVideo" ADD CONSTRAINT "generatedVideo_messageId_message_id_fk" FOREIGN KEY ("messageId") REFERENCES "public"."message"("id") ON DELETE no action ON UPDATE no action;