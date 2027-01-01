import { NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import prisma from "@/lib/prisma";

const DEMO_EMAIL = "demo@taskflow.local";

export async function GET(request: Request) {
  const { origin } = new URL(request.url);

  await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: "Demo User",
      image: "https://cdn-icons-png.flaticon.com/512/5110/5110617.png",
      emailVerified: new Date(),
    },
  });

  const rawToken = randomBytes(32).toString("hex");
  const hashedToken = createHash("sha256")
    .update(`${rawToken}${process.env.NEXTAUTH_SECRET}`)
    .digest("hex");

  await prisma.verificationToken.create({
    data: {
      identifier: DEMO_EMAIL,
      token: hashedToken,
      expires: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  const callbackUrl = encodeURIComponent(`${origin}/workspaces`);
  const verifyUrl = `${origin}/api/auth/callback/email?callbackUrl=${callbackUrl}&token=${rawToken}&email=${encodeURIComponent(
    DEMO_EMAIL,
  )}`;

  return NextResponse.redirect(verifyUrl);
}
