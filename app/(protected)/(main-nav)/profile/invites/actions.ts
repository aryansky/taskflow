"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function inviteResponse(
  response: "ACCEPTED" | "REJECTED",
  inviteId: string,
) {
  const session = await auth();
  if (!session) throw new Error("UNAUTHENTICATED");
  const userId = session.user.id;
  const userName = session.user.name || session.user.email;

  await prisma.$transaction(async (tx) => {
    const invite = await tx.workspaceInvite.findUnique({
      where: { id: inviteId },
    });

    if (!invite) throw new Error("INVITE_NOT_FOUND");
    if (invite.sentToId !== userId) throw new Error("UNAUTHORIZED");
    if (invite.status !== "PENDING")
      throw new Error("INVITE_ALREADY_RESPONDED");

    if (response === "ACCEPTED") {
      await tx.workspaceMember.create({
        data: {
          workspaceId: invite.workspaceId,
          userId: invite.sentToId,
        },
      });
    }

    await tx.workspaceInvite.update({
      where: { id: invite.id },
      data: { status: response, respondedAt: new Date() },
    });

    const activities =
      response === "ACCEPTED"
        ? [
            {
              workspaceId: invite.workspaceId,
              userId,
              type: "INVITE_ACCEPTED" as const,
              message: `${userName} accepted the invitation`,
            },
            {
              workspaceId: invite.workspaceId,
              userId,
              type: "MEMBER_JOINED" as const,
              message: `${userName} joined the workspace`,
            },
          ]
        : [
            {
              workspaceId: invite.workspaceId,
              userId,
              type: "INVITE_REJECTED" as const,
              message: `${userName} rejected the invitation`,
            },
          ];

    await tx.workspaceActivityLog.createMany({
      data: activities,
    });
  });

  revalidatePath("/profile/invites");
}
