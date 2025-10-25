CREATE TABLE "presets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"systemPrompt" text NOT NULL,
	"instructionPrompt" text NOT NULL,
	"referenceImageUrl" text NOT NULL
);
