"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { MailCheck, PackageCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import GoogleSignInButton from "./google-signin-button";
import GithubSignInButton from "./github-signin-button";
import Link from "next/link";

export function SigninForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle",
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");

    const res = await signIn("email", {
      email: email.toLowerCase().trim(),
      callbackUrl: "/dashboard",
      redirect: false,
    });

    if (res?.error) {
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          {status === "sent" ? (
            <div className="flex flex-col items-center justify-center gap-4 p-6 text-center md:p-8">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MailCheck className="size-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold">Check your inbox</h2>
                <p className="text-sm text-muted-foreground">
                  We sent a sign-in link to{" "}
                  <span className="font-medium text-foreground">{email}</span>
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setStatus("idle");
                  setEmail("");
                }}
              >
                Use a different email
              </Button>
            </div>
          ) : (
            <form className="p-6 md:p-8" onSubmit={handleSubmit}>
              <FieldGroup>
                <div className="flex flex-col items-center gap-2 text-center">
                  <h1 className="text-2xl font-bold">Welcome</h1>
                  <p className="text-balance text-muted-foreground">
                    Create or Login to your TaskFlow account
                  </p>
                </div>
                <Field className="grid grid-cols-1 gap-4">
                  <Link href={"/api/auth/demo"}>
                    <Button variant="default" type="button" className="w-full">
                      Login to Demo Account
                    </Button>
                  </Link>
                </Field>
                <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                  or sign in
                </FieldSeparator>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "loading"}
                    required
                  />
                </Field>
                {status === "error" && (
                  <p className="text-sm text-destructive">
                    Could not send sign-in link. Please try again.
                  </p>
                )}
                <Field>
                  <Button type="submit" disabled={status === "loading"}>
                    {status === "loading"
                      ? "Sending link..."
                      : "Send sign-in link"}
                  </Button>
                </Field>
                <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                  Or continue with
                </FieldSeparator>
                <Field className="grid grid-cols-2 gap-4">
                  <GoogleSignInButton />
                  <GithubSignInButton />
                </Field>
              </FieldGroup>
            </form>
          )}
          <div className="relative hidden bg-muted md:block">
            <div className="flex h-full w-full items-center justify-center gap-1 px-2">
              <PackageCheck className="text-primary" size={48} />
              <h1 className="text-4xl font-bold text-primary">TaskFlow</h1>
            </div>
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}
