-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_account_id" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "is_training_category" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category_details" (
    "id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "value" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "category_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_entries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "slot" TEXT NOT NULL,
    "task_index" INTEGER NOT NULL,
    "activity" TEXT,
    "category_id" UUID,
    "detail_id" UUID,

    CONSTRAINT "day_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_lists" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "field_name" TEXT NOT NULL,
    "idx" INTEGER NOT NULL,
    "value" TEXT,

    CONSTRAINT "day_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_text" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "field_name" TEXT NOT NULL,
    "value" TEXT,

    CONSTRAINT "day_text_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_food" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "breakfast" TEXT,
    "lunch" TEXT,
    "dinner" TEXT,
    "snack1" TEXT,
    "snack2" TEXT,
    "snack3" TEXT,
    "water" TEXT,

    CONSTRAINT "day_food_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "month_goals" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "month" TEXT NOT NULL,
    "idx" INTEGER NOT NULL,
    "value" TEXT,
    "done" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "month_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_provider_account_id_key" ON "accounts"("provider", "provider_account_id");

-- CreateIndex
CREATE UNIQUE INDEX "categories_user_id_key_key" ON "categories"("user_id", "key");

-- CreateIndex
CREATE INDEX "day_entries_user_id_date_idx" ON "day_entries"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "day_entries_user_id_date_slot_task_index_key" ON "day_entries"("user_id", "date", "slot", "task_index");

-- CreateIndex
CREATE INDEX "day_lists_user_id_date_idx" ON "day_lists"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "day_lists_user_id_date_field_name_idx_key" ON "day_lists"("user_id", "date", "field_name", "idx");

-- CreateIndex
CREATE INDEX "day_text_user_id_date_idx" ON "day_text"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "day_text_user_id_date_field_name_key" ON "day_text"("user_id", "date", "field_name");

-- CreateIndex
CREATE INDEX "day_food_user_id_date_idx" ON "day_food"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "day_food_user_id_date_key" ON "day_food"("user_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "month_goals_user_id_month_idx_key" ON "month_goals"("user_id", "month", "idx");

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category_details" ADD CONSTRAINT "category_details_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_entries" ADD CONSTRAINT "day_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_entries" ADD CONSTRAINT "day_entries_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_entries" ADD CONSTRAINT "day_entries_detail_id_fkey" FOREIGN KEY ("detail_id") REFERENCES "category_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_lists" ADD CONSTRAINT "day_lists_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_text" ADD CONSTRAINT "day_text_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_food" ADD CONSTRAINT "day_food_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "month_goals" ADD CONSTRAINT "month_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
