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
import TaskActions from "./TaskActions";
import { Calendar, Eye } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function TaskCard({
  taskId,
  title,
  assignedToEmail,
  dueDate,
  description,
  status,
  showActions = false,
}: TaskCardProps) {
  const isOverdue = dueDate && dueDate < new Date();
  return (
    // <div className="w-full flex border border-border p-6 rounded-lg bg-card dark:hover:bg-black/10 transition">
    //   <div className="w-full">
    //     <div className="flex justify-between items-center w-full">
    //       <h3 className="leading-none font-semibold text-md">{title}</h3>
    //     </div>
    //     <p className="text-xs text-neutral-400 mt-1 max-w-4xl line-clamp-2">
    //       Assigned to {assignedToEmail}
    //     </p>
    //     <TaskStatus status={status} isOverdue={isOverdue ?? undefined} />
    //   </div>
    //   <div>
    //     <span className="flex gap-1 items-center">
    //       <Calendar size={20} /> Due:{" "}
    //       {dueDate ? dueDate.toLocaleDateString() : "—"}
    //     </span>
    //     {showActions && <TaskActions status={status} taskId={taskId} />}
    //   </div>
    // </div>
    <Card className="w-full rounded-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="line-clamp-2">
          {description}
        </CardDescription>
        <CardAction>
          <TaskStatus status={status} isOverdue={isOverdue ?? undefined} />
        </CardAction>
      </CardHeader>
      {/* <CardContent>
        <p>Hello</p>
      </CardContent> */}
      <CardFooter className="flex justify-between">
        {/* <Button className="w-full">View</Button> */}
        <div>
          <p className="text-muted-foreground">Created by {assignedToEmail}</p>
          <p className="text-muted-foreground">Assigned to {assignedToEmail}</p>
        </div>
        <Link
          href={`/tasks/${taskId}`}
          className={cn(buttonVariants({ variant: "default" }), "")}
        >
          <Eye />
          View
        </Link>
      </CardFooter>
    </Card>
  );
}
