ALTER TABLE "problems" ADD COLUMN "time_limit_ms" integer DEFAULT 2000 NOT NULL;--> statement-breakpoint
ALTER TABLE "problems" ADD COLUMN "memory_limit_mb" integer DEFAULT 256 NOT NULL;--> statement-breakpoint
ALTER TABLE "problems" ADD COLUMN "editorial" jsonb;--> statement-breakpoint
-- 난이도를 3단계(입문·중급·심화)에서 5단계(입문·초급·중급·상급·최상급)로 늘린다. 중급(2)은 3, 심화(3)는 상급(4)으로 옮긴다.
UPDATE "problems" SET "level" = "level" + 1 WHERE "level" >= 2;