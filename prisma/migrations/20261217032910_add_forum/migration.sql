-- CreateTable
CREATE TABLE "forum_category" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "forum_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_community" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "rules" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_community_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_community_member" (
    "id" TEXT NOT NULL,
    "communityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_community_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_post" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "communityId" TEXT NOT NULL,
    "categoryId" TEXT,
    "score" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forum_post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_post_vote" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,

    CONSTRAINT "forum_post_vote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_comment" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "parentId" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_comment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "forum_category_slug_key" ON "forum_category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "forum_community_slug_key" ON "forum_community"("slug");

-- CreateIndex
CREATE INDEX "forum_community_member_userId_idx" ON "forum_community_member"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "forum_community_member_communityId_userId_key" ON "forum_community_member"("communityId", "userId");

-- CreateIndex
CREATE INDEX "forum_post_communityId_idx" ON "forum_post"("communityId");

-- CreateIndex
CREATE INDEX "forum_post_categoryId_idx" ON "forum_post"("categoryId");

-- CreateIndex
CREATE INDEX "forum_post_createdAt_idx" ON "forum_post"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "forum_post_vote_postId_userId_key" ON "forum_post_vote"("postId", "userId");

-- CreateIndex
CREATE INDEX "forum_comment_postId_idx" ON "forum_comment"("postId");

-- CreateIndex
CREATE INDEX "forum_comment_parentId_idx" ON "forum_comment"("parentId");

-- AddForeignKey
ALTER TABLE "forum_community_member" ADD CONSTRAINT "forum_community_member_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "forum_community"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_community_member" ADD CONSTRAINT "forum_community_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post" ADD CONSTRAINT "forum_post_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post" ADD CONSTRAINT "forum_post_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "forum_community"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post" ADD CONSTRAINT "forum_post_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "forum_category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post_vote" ADD CONSTRAINT "forum_post_vote_postId_fkey" FOREIGN KEY ("postId") REFERENCES "forum_post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post_vote" ADD CONSTRAINT "forum_post_vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_comment" ADD CONSTRAINT "forum_comment_postId_fkey" FOREIGN KEY ("postId") REFERENCES "forum_post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_comment" ADD CONSTRAINT "forum_comment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_comment" ADD CONSTRAINT "forum_comment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "forum_comment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
