-- AlterTable
ALTER TABLE "forum_comment" ADD COLUMN     "isAnonymous" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "forum_post" ADD COLUMN     "isAnonymous" BOOLEAN NOT NULL DEFAULT false;

-- Baris lama dibuat saat forum masih selalu anonim, jadi tetap disembunyikan.
UPDATE "forum_comment" SET "isAnonymous" = true;
UPDATE "forum_post" SET "isAnonymous" = true;
