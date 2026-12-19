import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import prisma from "@/lib/prisma";
import {
  Check,
  CircleDashed,
  CircleDot,
  Mail,
  UsersRound,
  CalendarClock,
  Dot,
} from "lucide-react";

type WorkspaceOverviewProps = {
  tasks: {
    completed: number;
    inProgress: number;
    toDo: number;
    overDue: number;
  };
  taskCount: number;
  taskDueThisWeekCount: number;
  workspaceId: string;
  memberCount: number;
};

export default async function WorkspaceOverview(
  workspaceOverview: WorkspaceOverviewProps,
) {
  const activities = await prisma.workspaceActivityLog.findMany({
    where: {
      workspaceId: workspaceOverview.workspaceId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
  });

  const pendingInviteCount = await prisma.workspaceInvite.count({
    where: {
      workspaceId: workspaceOverview.workspaceId,
      status: "PENDING",
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  return (
    <Card className="px-4">
      <CardHeader>
        <CardTitle className="text-lg">Workspace Overview</CardTitle>
      </CardHeader>
      <Separator className="w-[10]" />
      <CardContent>
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Tasks</h2>
          <p className="flex items-center gap-2">
            <Check color="green" size={16} />{" "}
            {workspaceOverview.tasks.completed} Completed
          </p>
          <p className="flex items-center gap-2">
            <CircleDashed
              className="text-yellow-600 dark:text-yellow-300"
              size={16}
            />{" "}
            {workspaceOverview.tasks.inProgress} In Progress
          </p>
          <p className="flex items-center gap-2">
            <CircleDot size={16} /> {workspaceOverview.tasks.toDo} To Do
          </p>
          <p className="flex items-center gap-2">
            <CalendarClock
              size={16}
              className="text-red-700 dark:text-red-700"
            />{" "}
            {workspaceOverview.tasks.overDue} Over Due
          </p>
        </div>
        <Separator className="w-[10]" />
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Stats</h2>
          <p className="flex items-center gap-2">
            Tasks - {workspaceOverview.taskCount}
          </p>
          <p className="flex items-center gap-2">
            Tasks due this week - {workspaceOverview.taskDueThisWeekCount}
          </p>
        </div>
        <Separator className="w-[10]" />
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          {activities.length > 0 ? (
            activities.map((a) => {
              return (
                <>
                  <p className="flex items-center gap-2 text-2xs" key={a.id}>
                    {a.message}
                  </p>
                </>
              );
            })
          ) : (
            <p className="flex items-center">No recent activity ...</p>
          )}
        </div>
        <Separator className="w-10" />
      </CardContent>
      <CardFooter className="flex flex-col gap-1 items-start text-muted-foreground">
        <p className="flex items-center gap-2">
          <UsersRound size={16} /> {workspaceOverview.memberCount} Members
        </p>
        <p className="flex items-center gap-2">
          <Mail size={16} /> {pendingInviteCount} Pending invites
        </p>
      </CardFooter>
    </Card>
  );
}
