ALTER TABLE "profiles" ADD COLUMN "health" integer DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "withdrawals_held" boolean DEFAULT false NOT NULL;
