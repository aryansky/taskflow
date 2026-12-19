import { Status } from "./generated/prisma/enums";

export const statusTextMap: Record<Status, string> = {
  TBD: "OPEN",
  IN_PROGRESS: "ONGOING",
  DONE: "COMPLETED",
};
