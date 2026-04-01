-- Nexus — schema mínimo para Postgres (Neon, Supabase, local, etc.)
-- Executar uma vez na base ligada em DATABASE_URL (ex.: Neon → SQL Editor → colar → Run).
-- Requer PostgreSQL 13+ (gen_random_uuid).

-- Histórico de chat (TypeORM entity: History → tabela chat_history)
CREATE TABLE IF NOT EXISTS "chat_history" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "thread_id" character varying(255) NOT NULL,
  "agent_type" character varying(32),
  "message" text NOT NULL,
  "response" text NOT NULL,
  "status" character varying(32) NOT NULL DEFAULT 'completed',
  "system_message" text,
  "temperature" double precision NOT NULL DEFAULT 0.8,
  "max_tokens" integer NOT NULL DEFAULT 16000,
  "error_message" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "PK_chat_history" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "IDX_chat_history_thread_id_is_active"
  ON "chat_history" ("thread_id", "is_active");

-- Conteúdos enviados / extraídos (TypeORM entity: UploadedContent)
CREATE TABLE IF NOT EXISTS "user_uploaded_contents" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" character varying(255) NOT NULL,
  "filename" text NOT NULL,
  "mime_type" character varying(255) NOT NULL,
  "size" bigint NOT NULL,
  "text_content" text NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "PK_user_uploaded_contents" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "IDX_user_uploaded_contents_user_id_created_at"
  ON "user_uploaded_contents" ("user_id", "created_at");
