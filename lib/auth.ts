import { getServerSession, NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import prisma from "./prisma";
import { PrismaAdapter } from "@auth/prisma-adapter";

export const authOptions = {
  adapter: PrismaAdapter(prisma),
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
