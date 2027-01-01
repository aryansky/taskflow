import { PrismaClient, Status, User, WorkspaceRole } from "@/lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedUsers } from "./data/users";
import { seedTaskTitles } from "./data/tasks";
import { pickRandom } from "./utils/random";
import { seedComments } from "./data/comments";
import { randomDate } from "./utils/randomDate";
import { demoUserSeedWorkspaces, seedWorkspaces } from "./data/workspaces";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const randomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

async function main() {
  // Create users
  await prisma.user.createMany({
    data: seedUsers.map((user) => {
      const [first, last] = user.email.split("@")[0].split(".");

      return {
        name: `${capitalize(first)} ${capitalize(last)}`,
        email: user.email,
        image: user.imageUrl,
      };
    }),
    skipDuplicates: true,
  });

  // Reset the database
  await prisma.comment.deleteMany({});
  await prisma.workspaceActivityLog.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.workspaceInvite.deleteMany({});
  await prisma.workspaceMember.deleteMany({});
  await prisma.workspace.deleteMany({});

  const DEMO_EMAIL = "demo@taskflow.local";

  // CreateDemo User
  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: "Demo User",
      image: "https://cdn-icons-png.flaticon.com/512/5110/5110617.png",
      emailVerified: new Date(),
    },
  });

  if (!demoUser) throw new Error("Error, creating demo user");

  const allUsers = await prisma.user.findMany();
  const users = allUsers.filter((user) => user.id !== demoUser.id);

  // Create Demo User's Workspaces
  await Promise.all(
    demoUserSeedWorkspaces.map(async (workspace) => {
      return await prisma.$transaction(async (tx) => {
        const createdWorkspace = await tx.workspace.create({
          data: {
            name: workspace.name,
            imageUrl: workspace.imageUrl,
            description: workspace.description,
          },
        });

        const owner = await tx.workspaceMember.create({
          data: {
            workspaceId: createdWorkspace.id,
            userId: demoUser.id,
            role: "OWNER",
          },
        });

        return {
          ...createdWorkspace,
          owner: owner,
        };
      });
    }),
  );

  // Create Workspaces with Owners
  await Promise.all(
    seedWorkspaces.map(async (workspace) => {
      return await prisma.$transaction(async (tx) => {
        const createdWorkspace = await tx.workspace.create({
          data: {
            name: workspace.name,
            imageUrl: workspace.imageUrl,
            description: workspace.description,
          },
        });

        const owner = await tx.workspaceMember.create({
          data: {
            workspaceId: createdWorkspace.id,
            userId: pickRandom(users).id,
            role: "OWNER",
          },
        });

        return { ...createdWorkspace, owner: owner };
      });
    }),
  );

  const workspaces = await prisma.workspace.findMany();

  const today = new Date();
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(today.getMonth() - 6);
  const sixMonthsFromNow = new Date(today);
  sixMonthsFromNow.setMonth(today.getMonth() + 6);

  // Create workspace members with invites
  await Promise.all(
    workspaces.map(async (workspace) => {
      const workspaceOwner = await prisma.workspaceMember.findFirst({
        where: {
          workspaceId: workspace.id,
          role: "OWNER",
        },
        include: {
          user: true,
        },
      });
      const ownerId = workspaceOwner!.userId;

      const roles: WorkspaceRole[] = ["ADMIN", "MEMBER"];
      const workspaceUsers = users.reduce<{
        accepted: User[];
        rejected: User[];
        pending: User[];
      }>(
        (acc, user) => {
          const inviteStatus = pickRandom(["accepted", "rejected", "pending", "skip"] as const);
          if (inviteStatus !== "skip" && user.id !== ownerId) {
            acc[inviteStatus].push(user);
          }
          return acc;
        },
        { accepted: [], rejected: [], pending: [] },
      );

      if (ownerId !== demoUser.id) {
        workspaceUsers.accepted.push(demoUser);
      }

      await prisma.workspaceMember.createMany({
        data: workspaceUsers.accepted.map((user) => {
          return {
            userId: user.id,
            workspaceId: workspace.id,
            role: pickRandom(roles),
          };
        }),
      });

      const statuses = [
        ["ACCEPTED", workspaceUsers.accepted],
        ["REJECTED", workspaceUsers.rejected],
        ["PENDING", workspaceUsers.pending],
      ] as const;

      await prisma.workspaceInvite.createMany({
        data: statuses.flatMap(([status, list]) =>
          list.map((user) => {
            const createdAt = randomDate(sixMonthsAgo, today);
            const expiresAt = randomDate(createdAt, sixMonthsFromNow);
            const respondedBy = expiresAt < today ? expiresAt : today;

            return {
              workspaceId: workspace.id,
              invitedById: ownerId,
              sentToId: user.id,
              status,
              createdAt,
              expiresAt,
              respondedAt: status === "PENDING" ? null : randomDate(createdAt, respondedBy),
            };
          }),
        ),
      });

      const invites = await prisma.workspaceInvite.findMany({
        where: { workspaceId: workspace.id },
        include: {
          sentTo: true,
        },
      });

      await prisma.workspaceActivityLog.createMany({
        data: invites.map((invite) => {
          return {
            userId: ownerId,
            workspaceId: workspace.id,
            type: "INVITE_SENT",
            message: `${workspaceOwner!.user.name || workspaceOwner!.user.email} has invited - "${invite.sentTo.name || invite.sentTo.email}"`,
            createdAt: invite.createdAt,
          };
        }),
      });
    }),
  );

  // Create tasks for workspaces
  await Promise.all(
    workspaces.map(async (workspace) => {
      const TASK_COUNT = randomInt(35, 80);
      const workspaceMembers = await prisma.workspaceMember.findMany({
        where: {
          workspaceId: workspace.id,
        },
        include: {
          user: true,
        },
      });
      const workspaceAdminOrOwner = workspaceMembers.filter((wm) => wm.role !== "MEMBER");
      for (let i = 0; i < TASK_COUNT; i++) {
        const creator = pickRandom(workspaceAdminOrOwner);
        const assignee = pickRandom(workspaceMembers);
        const createdAt = randomDate(sixMonthsAgo, today);
        const dueDate = randomDate(createdAt, sixMonthsFromNow);

        const task = await prisma.task.create({
          data: {
            workspaceId: workspace.id,
            title: pickRandom(seedTaskTitles),
            description:
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            status: pickRandom(["TBD", "IN_PROGRESS", "DONE"]) as Status,
            createdById: creator.userId,
            assignedToId: assignee.userId,
            dueDate,
            createdAt,
          },
        });

        await prisma.workspaceActivityLog.create({
          data: {
            userId: creator.userId,
            workspaceId: workspace.id,
            taskId: task.id,
            type: "TASK_CREATED",
            message: `${creator.user.name || creator.user.email} created the task - "${task.title}"`,
            createdAt,
          },
        });
      }
    }),
  );

  // Create comments in tasks
  const tasks = await prisma.task.findMany();
  for (const task of tasks) {
    const workspaceMembers = await prisma.workspaceMember.findMany({
      where: { workspaceId: task.workspaceId },
      include: { user: true },
    });

    const commentCount = randomInt(1, 20);

    for (let i = 0; i < commentCount; i++) {
      const membership = pickRandom(workspaceMembers);
      const createdAt = randomDate(task.createdAt, today);

      await prisma.comment.create({
        data: {
          text: pickRandom(seedComments),
          taskId: task.id,
          userId: membership.user.id,
          createdAt,
        },
      });
      await prisma.workspaceActivityLog.create({
        data: {
          workspaceId: task.workspaceId,
          userId: membership.user.id,
          type: "COMMENT_ADDED",
          taskId: task.id,
          message: `${membership.user.name || membership.user.email} has commented on the task - "${task.title}"`,
          createdAt,
        },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
