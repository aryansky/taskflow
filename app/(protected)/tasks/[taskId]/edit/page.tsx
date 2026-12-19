import prisma from "@/lib/prisma";
import { forbidden, notFound } from "next/navigation";
import UpdateTaskForm from "../../_components/UpdateTaskForm";
import { requireWorkspaceMember } from "@/lib/workspace/guards";
import MainContainer from "@/components/ui/layout/main-container";
import { auth } from "@/lib/auth";

export default async function EditTask({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = await params;
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      assignedTo: { select: { email: true } },
      workspace: {
        select: { name: true, id: true },
      },
    },
  });
  if (!task) notFound();

  const membership = await requireWorkspaceMember(task.workspaceId);
  const session = await auth();

  const canEditTask =
    membership.role === "OWNER" ||
    membership.role === "ADMIN" ||
    membership.userId === task.createdById;

  if (!canEditTask) forbidden();

  return (
    <MainContainer
      breadcrumbs={[
        { title: "workspaces", href: "/workspaces" },
        {
          title: `${task.workspace.name}`,
          href: `/workspaces/${task.workspace.id}`,
        },
        { title: task.title, href: `/tasks/${task.id}` },
        { title: "Edit", href: `/tasks/${task.id}/edit` },
      ]}
      backPath={`/tasks/${task.id}`}
      user={session!.user}
    >
      <div className="max-w-2xl mt-4">
        <h1 className="text-4xl tracking-tight font-bold mb-12">Edit Task</h1>
        <UpdateTaskForm
          taskId={task.id}
          title={task.title}
          description={task.description}
          dueDate={task.dueDate}
          assignedToEmail={task.assignedTo.email}
        />
      </div>
    </MainContainer>
  );
}
