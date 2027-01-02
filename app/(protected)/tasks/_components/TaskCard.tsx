interface TaskCardProps {
  taskId: string;
  title: string;
  assignedToEmail: string;
  createdByEmail: string;
  description: string;
  createdAt: Date;
  dueDate: Date | null;
  status: Status;
  showActions?: boolean;
}

import TaskStatus from "./TaskStatus";
import { Status } from "@/lib/generated/prisma/enums";
import { Eye } from "lucide-react";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function TaskCard({
  taskId,
  title,
  assignedToEmail,
  createdByEmail,
  dueDate,
  description,
  status,
  showActions = false,
}: TaskCardProps) {
  const isOverdue = dueDate && dueDate < new Date();
  return (
    <Card className="w-full rounded-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="line-clamp-2">{description}</CardDescription>
        <CardAction>
          <TaskStatus status={status} isOverdue={isOverdue ?? undefined} />
        </CardAction>
      </CardHeader>
      <CardFooter className="flex justify-between">
        <div>
          <p className="text-muted-foreground">Created by {createdByEmail}</p>
          <p className="text-muted-foreground">Assigned to {assignedToEmail}</p>
        </div>
        <Link href={`/tasks/${taskId}`} className={cn(buttonVariants({ variant: "default" }), "")}>
          <Eye />
          View
        </Link>
      </CardFooter>
    </Card>
  );
}
