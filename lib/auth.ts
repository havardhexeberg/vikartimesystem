import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "./prisma"
import bcrypt from "bcrypt"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Mangler e-post eller passord")
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          },
          include: {
            vikarProfile: true,
            schoolAdmins: {
              include: {
                school: true
              }
            }
          }
        })

        if (!user || !user.password) {
          throw new Error("Ugyldig e-post eller passord")
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Ugyldig e-post eller passord")
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          vikarProfile: user.vikarProfile,
          schoolAdmins: user.schoolAdmins,
        }
      }
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.vikarProfile = user.vikarProfile
        token.schoolAdmins = user.schoolAdmins
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.vikarProfile = token.vikarProfile as any
        session.user.schoolAdmins = token.schoolAdmins as any
      }
      return session
    }
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
}
