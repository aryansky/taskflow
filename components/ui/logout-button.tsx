"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { signOut } from "next-auth/react";
import { Button } from "./button";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  return (
    <Dialog>
      <form>
        <DialogTrigger asChild>
          <Button
            variant={"ghost"}
            className="w-full hover:cursor-default flex justify-start rounded"
          >
            <LogOut />
            Sign Out
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Sign Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant={"destructive"}
              onClick={() => {
                signOut();
              }}
            >
              <LogOut />
              Sign out
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
