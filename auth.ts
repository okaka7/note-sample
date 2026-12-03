import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

declare module "next-auth" {
  interface Session {
    ownerId?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  callbacks: {
    jwt({ token, account }) {
      if (account?.provider === "github") token.sub = account.providerAccountId;
      return token;
    },
    session({ session, token }) {
      session.ownerId = token.sub;
      return session;
    },
  },
});
