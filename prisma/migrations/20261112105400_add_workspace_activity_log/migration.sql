-- CreateEnum
CREATE TYPE "WorkspaceActivityType" AS ENUM ('MEMBER_JOINED', 'MEMBER_LEFT', 'TASK_CREATED', 'TASK_COMPLETED', 'TASK_UPDATED', 'TASK_DELETED', 'COMMENT_ADDED', 'COMMENT_DELETED', 'INVITE_SENT', 'INVITE_ACCEPTED', 'INVITE_REJECTED');

-- CreateTable
CREATE TABLE "WorkspaceActivityLog" (
    "id" TEXT NOT NULL,
    "type" "WorkspaceActivityType" NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkspaceActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WorkspaceActivityLog_workspaceId_createdAt_idx" ON "WorkspaceActivityLog"("workspaceId", "createdAt");

-- AddForeignKey
ALTER TABLE "WorkspaceActivityLog" ADD CONSTRAINT "WorkspaceActivityLog_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceActivityLog" ADD CONSTRAINT "WorkspaceActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceActivityLog" ADD CONSTRAINT "WorkspaceActivityLog_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;
