import { getServerSession, NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import EmailProvider from "next-auth/providers/email";
import prisma from "./prisma";
import { PrismaAdapter } from "@auth/prisma-adapter";

const baseAdapter = PrismaAdapter(prisma);

export const authOptions = {
  adapter: {
    ...baseAdapter,
    deleteSession: async (sessionToken: string) => {
      await prisma.session.deleteMany({ where: { sessionToken } });
    },
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      allowDangerousEmailAccountLinking: true,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID as string,
      clientSecret: process.env.GITHUB_SECRET as string,
      allowDangerousEmailAccountLinking: true,
    }),
    EmailProvider({
      from: process.env.EMAIL_FROM,
      async sendVerificationRequest({ identifier: email, url, provider }) {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: provider.from,
            to: email,
            subject: "Sign in to Taskflow",
            html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>Sign in to Taskflow</h2>
            <p>Click the button below to sign in to your account:</p>
            <a href="${url}" style="display: inline-block; padding: 12px 20px; background: #000; color: #fff; text-decoration: none; border-radius: 6px;">
              Sign in
            </a>
            <p style="color: #666; font-size: 12px; margin-top: 24px;">
              If you didn't request this email, you can safely ignore it.
            </p>
          </div>
        `,
          }),
        });

        if (!res.ok) {
          const error = await res.text();
          throw new Error(`Resend error: ${error}`);
        }
      },
    }),
  ],
  session: {
    strategy: "database",
  },
  events: {
    async linkAccount({ user, profile }) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(user.name ? {} : { name: profile.name }),
          ...(user.image ? {} : { image: profile.image }),
        },
      });
    },
  },
  pages: {
    signIn: "/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user }) {
      if (user.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { isActive: true },
        });
        if (existingUser && !existingUser.isActive) {
          return false;
        }
      }
      return true;
    },
    //   if (account && user?.email) {
    //     const dbUser = await prisma.user.findUnique({
    //       where: { email: user.email },
    //       select: {
    //         id: true,
    //         email: true,
    //         image: true,
    //       },
    //     });

    //     if (dbUser) {
    //       token.id = dbUser.id;
    //       token.email = dbUser.email;
    //       token.image = dbUser.image;
    //     }
    //   }

    //   return token;
    // },
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
        session.user.email = user.email;
      }
      return session;
    },
  },
} satisfies NextAuthOptions;

export const auth = () => getServerSession(authOptions);
