import { auth } from "@/lib/auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireWorkspaceMember } from "@/lib/workspace/guards";
import { getWorkspaceWithTasks } from "@/lib/workspace/queries";
import { buttonVariants } from "@/components/ui/button";
import EditWorkspaceDialog from "./_components/EditWorkspaceDialog";
import TaskCard from "../../tasks/_components/TaskCard";
import MainContainer from "@/components/ui/layout/main-container";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import WorkspaceOverview from "./_components/WorkspaceOverview";
import PageButtonGroup from "@/components/ui/page-button-group";

const PAGE_SIZE = 10;

export default async function Workspace({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/api/auth/signin");
  const { id } = await params;
  const query = await searchParams;

  const membership = await requireWorkspaceMember(id);
  if (!membership) notFound();
  const isOwnerOrAdmin = membership.role === "ADMIN" || membership.role === "OWNER";

  const pageNumber = Math.max(1, Math.floor(Number(query.page)) || 1);

  const workspace = await getWorkspaceWithTasks(
    id,
    (pageNumber - 1) * PAGE_SIZE,
    PAGE_SIZE,
    isOwnerOrAdmin ? undefined : session.user.id,
  );
  if (!workspace) notFound();

  return (
    <MainContainer
      breadcrumbs={[
        { title: "workspaces", href: "/workspaces" },
        { title: `${workspace.name}`, href: `/workspaces/${workspace.id}` },
      ]}
      backPath={"/workspaces"}
      user={session.user}
      heading={workspace.name}
      workspaceImage={workspace.imageUrl ?? undefined}
      showWorkspaceImage={true}
      description={workspace.description ?? undefined}
      actions={
        membership.role === "OWNER" && (
          <EditWorkspaceDialog
            workspaceDescription={workspace.description}
            workspaceImageUrl={workspace.imageUrl}
            workspaceName={workspace.name}
            workspaceId={workspace.id}
          />
        )
      }
    >
      <section id="page-top" className="flex justify-between my-6 w-full">
        <div className="grow mx-auto min-[86rem]:mx-0">
          <div className="flex gap-4 items-center justify-between border rounded-2xl py-2 px-6 mt-8 bg-card text-card-foreground">
            <h2 className="font-bold text-2xl">Tasks</h2>
            <div className="flex items-center gap-2">
              <Input placeholder="Search" disabled className="max-w-xs" />
              {isOwnerOrAdmin && (
                <Link
                  href={`/workspaces/${workspace.id}/new-task`}
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  <Plus /> New Task
                </Link>
              )}
            </div>
          </div>
          <div key={pageNumber} id="tasks" className="grid grid-cols-1 gap-4 my-4">
            {workspace.tasks.map((task, index) => (
              <div
                key={task.id}
                className="animate-in fade-in slide-in-from-bottom-3 duration-300 fill-mode-backwards motion-reduce:animate-none"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <TaskCard
                  {...task}
                  taskId={task.id}
                  assignedToEmail={task.assignedTo.email}
                  createdByEmail={task.createdBy.email}
                />
              </div>
            ))}
          </div>
          <div className="flex w-full items-center justify-center mt-8">
            <PageButtonGroup
              currentPage={pageNumber}
              pageCount={Math.ceil(workspace._count.tasks / 10)}
              url={`/workspaces/${workspace.id}`}
            />
          </div>
        </div>
        <div className="hidden mt-8 pl-4 min-[86rem]:flex grow min-w-sm mx-auto flex-1 flex-col gap-4">
          <WorkspaceOverview workspaceId={workspace.id} workspaceMemberCount={workspace._count.members} />
        </div>
      </section>
    </MainContainer>
  );
}
