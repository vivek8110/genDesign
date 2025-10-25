ALTER TABLE "presets" RENAME COLUMN "systemPrompt" TO "prompt";--> statement-breakpoint
ALTER TABLE "presets" DROP COLUMN "description";--> statement-breakpoint
ALTER TABLE "presets" DROP COLUMN "instructionPrompt";