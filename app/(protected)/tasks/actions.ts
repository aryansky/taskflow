"use server";

import prisma from "@/lib/prisma";
import { Status } from "@/lib/generated/prisma/client";
import { revalidatePath } from "next/cache";
import z from "zod";
import { updateTaskSchema } from "./schema";
import { TaskState } from "./types";
import { requireWorkspaceMember } from "@/lib/workspace/guards";
import { forbidden } from "next/navigation";
import { statusTextMap } from "@/lib/task-constants";

export async function updateTaskStatus(taskId: string, newStatus: Status) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("TASK_NOT_FOUND");

  const membership = await requireWorkspaceMember(task.workspaceId);

  const canUpdateStatus =
    membership.role === "OWNER" ||
    membership.role === "ADMIN" ||
    membership.userId === task.assignedToId;

  if (!canUpdateStatus) forbidden();

  await prisma.$transaction(async (tx) => {
    await tx.task.update({
      where: { id: taskId },
      data: { status: newStatus },
    });
    await tx.workspaceActivityLog.create({
      data: {
        workspaceId: task.workspaceId,
        userId: membership.userId,
        taskId,
        type: "TASK_UPDATED",
        message: `${membership.user.name || membership.user.email} updated the task - "${task.title}" to ${statusTextMap[newStatus]}`,
      },
    });
  });

  revalidatePath(`/workspaces/${task.workspaceId}`);
  revalidatePath(`/tasks/${taskId}`);
}

export async function updateTask(
  taskId: string,
  data: z.infer<typeof updateTaskSchema>,
): Promise<TaskState> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("TASK_NOT_FOUND");

  const membership = await requireWorkspaceMember(task.workspaceId);

  const canEditTask =
    membership.role === "OWNER" ||
    membership.role === "ADMIN" ||
    membership.userId === task.createdById;

  if (!canEditTask) forbidden();

  const parsed = updateTaskSchema.safeParse(data);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.update({
      where: {
        id: task.id,
      },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        dueDate: parsed.data.dueDate,
      },
    });
    await tx.workspaceActivityLog.create({
      data: {
        workspaceId: task.workspaceId,
        userId: membership.userId,
        taskId,
        type: "TASK_UPDATED",
        message: `${membership.user.name || membership.user.email} updated the task - "${task.title}"`,
      },
    });
  });

  return {
    success: {
      redirectPath: `/tasks/${taskId}`,
    },
  };
}

export async function deleteTask(taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: {
      title: true,
      workspaceId: true,
      createdById: true,
    },
  });
  if (!task) throw new Error("TASK_NOT_FOUND");

  const membership = await requireWorkspaceMember(task.workspaceId);

  const canDeleteTask =
    membership.role === "OWNER" ||
    membership.role === "ADMIN" ||
    membership.userId === task.createdById;

  if (!canDeleteTask) forbidden();

  await prisma.$transaction(async (tx) => {
    await tx.comment.deleteMany({
      where: { taskId },
    });
    await tx.task.delete({
      where: { id: taskId },
    });
    await tx.workspaceActivityLog.create({
      data: {
        workspaceId: task.workspaceId,
        userId: membership.userId,
        type: "TASK_DELETED",
        message: `${membership.user.name || membership.user.email} deleted the task - "${task.title}"`,
      },
    });
  });

  return {
    success: {
      redirectPath: `/workspaces/${task.workspaceId}`,
    },
  };
}
