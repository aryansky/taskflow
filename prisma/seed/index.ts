import { PrismaClient, Status } from "@/lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedUsers } from "./data/users";
import { seedTaskTitles } from "./data/tasks";
import { pickRandom } from "./utils/random";
import { seedComments } from "./data/comments";
import { randomDate } from "./utils/randomDate";
import { seedWorkspaces } from "./data/workspaces";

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
        imageUrl: user.imageUrl,
      };
    }),
    skipDuplicates: true,
  });

  await prisma.comment.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.workspaceInvite.deleteMany({});
  await prisma.workspaceMember.deleteMany({});
  await prisma.workspace.deleteMany({});

  // Users used to create workspaces
  const primaryUsersEmail = JSON.parse(process.env.PRIMARY_USERS ?? "[]");

  if (primaryUsersEmail.length === 0)
    throw new Error("PRIMARY_USERS not configured");

  const primaryUsers = await prisma.user.findMany({
    where: {
      email: { in: primaryUsersEmail },
    },
  });

  if (primaryUsers.length !== primaryUsersEmail.length)
    throw new Error("Primary Users have not been created");

  // Create Workspaces
  const workspaces = await Promise.all(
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
            userId: pickRandom(primaryUsers).id,
            role: "OWNER",
          },
        });

        return { ...createdWorkspace, owner: owner };
      });
    }),
  );

  const users = await prisma.user.findMany();

  // Create workspace members with invites
  await Promise.all(
    users.map(async (user) => {
      const randomWorkspace = pickRandom(workspaces);
      const expiresAtDate = randomDate(
        new Date("2026-01-01"),
        new Date("2026-08-01"),
      );
      await prisma.workspaceMember.upsert({
        where: {
          userId_workspaceId: {
            userId: user.id,
            workspaceId: randomWorkspace.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          workspaceId: randomWorkspace.id,
          role: pickRandom(["ADMIN", "MEMBER"]),
        },
      });

      if (user.id !== randomWorkspace.owner.userId) {
        await prisma.workspaceInvite.create({
          data: {
            workspaceId: randomWorkspace.id,
            invitedById: randomWorkspace.owner.userId,
            sentToId: user.id,
            status: "ACCEPTED",
            expiresAt: expiresAtDate,
          },
        });
      }

      for (let i = 0; i < randomInt(0, 5); i++) {
        const otherWorkspace = pickRandom(
          workspaces.filter((w) => w.id !== randomWorkspace.id),
        );
        const existingInvite = await prisma.workspaceInvite.findFirst({
          where: {
            workspaceId: otherWorkspace.id,
            sentToId: user.id,
          },
        });
        if (!existingInvite) {
          await prisma.workspaceInvite.create({
            data: {
              workspaceId: otherWorkspace.id,
              invitedById: otherWorkspace.owner.userId,
              sentToId: user.id,
              status: pickRandom(["PENDING", "REJECTED"]),
              expiresAt: expiresAtDate,
            },
          });
        }
      }
    }),
  );

  // Create tasks for workspaces
  await Promise.all(
    workspaces.map(async (workspace) => {
      const TASK_COUNT = randomInt(35, 80);
      const workspaceMembers = await prisma.workspaceMember.findMany({
        where: { workspaceId: workspace.id },
      });
      const workspaceAdminOrOwnerMember = workspaceMembers.filter(
        (wm) => wm.role !== "MEMBER",
      );
      for (let i = 0; i < TASK_COUNT; i++) {
        const creator = pickRandom(workspaceAdminOrOwnerMember);
        const assignee = pickRandom(workspaceMembers);
        const date = randomDate(new Date("2026-01-01"), new Date("2026-08-07"));

        await prisma.task.create({
          data: {
            workspaceId: workspace.id,
            title: pickRandom(seedTaskTitles),
            description:
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            status: pickRandom(["TBD", "IN_PROGRESS", "DONE"]) as Status,
            createdById: creator.userId,
            assignedToId: assignee.userId,
            dueDate: date,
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
    });
    for (let i = 0; i < randomInt(1, 15); i++) {
      await prisma.comment.create({
        data: {
          text: pickRandom(seedComments),
          taskId: task.id,
          userId: pickRandom(workspaceMembers).userId,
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
