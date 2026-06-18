-- AlterTable
ALTER TABLE "users" ADD COLUMN "refresh_token_hash" TEXT;

-- CreateTable
CREATE TABLE "magic_login_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "used_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "magic_login_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "magic_login_tokens_token_hash_key" ON "magic_login_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "magic_login_tokens_user_id_idx" ON "magic_login_tokens"("user_id");

-- CreateIndex
CREATE INDEX "magic_login_tokens_expires_at_idx" ON "magic_login_tokens"("expires_at");

-- AddForeignKey
ALTER TABLE "magic_login_tokens" ADD CONSTRAINT "magic_login_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
