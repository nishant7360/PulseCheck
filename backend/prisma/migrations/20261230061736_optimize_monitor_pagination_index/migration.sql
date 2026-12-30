-- DropIndex
DROP INDEX "monitors_userId_createdAt_idx";

-- CreateIndex
CREATE INDEX "monitors_userId_createdAt_id_idx" ON "monitors"("userId", "createdAt", "id");
