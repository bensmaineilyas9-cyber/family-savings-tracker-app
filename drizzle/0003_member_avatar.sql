ALTER TABLE "members" ADD COLUMN "avatar_url" text;--> statement-breakpoint
ALTER TABLE "members" DROP COLUMN "relation";--> statement-breakpoint
ALTER TABLE "members" DROP COLUMN "phone";