import { type NextAuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth'
import { cache } from 'react'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const rows = await sql`
          SELECT id, email, name, username, image_url, password_hash
          FROM users
          WHERE email = ${credentials.email}
          LIMIT 1
        `
        const user = rows[0]
        if (!user || !user.password_hash) return null

        const valid = await bcrypt.compare(credentials.password, user.password_hash as string)
        if (!valid) return null

        return {
          id: user.id as string,
          email: user.email as string,
          name: user.name as string | null,
          username: (user.username as string) ?? null,
          image: (user.image_url as string) ?? null,
        }
      },
    }),
  ],

  session: { strategy: 'jwt' },

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        if (!user.email) return false

        const existing = await sql`
          SELECT id, username FROM users WHERE email = ${user.email} LIMIT 1
        `

        if (existing.length === 0) {
          const created = await sql`
            INSERT INTO users (email, name, image_url)
            VALUES (${user.email}, ${user.name ?? null}, ${user.image ?? null})
            RETURNING id, username
          `
          if (created?.[0]) {
            user.id = created[0].id as string
              ; (user as any).username = created[0].username ?? null
          } else {
            return false
          }
        } else {
          const userId = existing[0]?.id as string
          if (!userId) return false

          user.id = userId
            ; (user as any).username = existing[0]?.username ?? null
          await sql`
            UPDATE users
            SET name = ${user.name ?? null}, image_url = ${user.image ?? null}, updated_at = now()
            WHERE id = ${userId}
          `
        }
      }
      return true
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.username = (user as any).username ?? null
      }

      // Allow manual session updates (needed for onboarding)
      if (trigger === 'update' && session?.username) {
        token.username = session.username
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.username = token.username as string | null
      }
      return session
    },
  },

  pages: {
    signIn: '/iniciar-sesion',
    error: '/iniciar-sesion',
  },

  secret: process.env.NEXTAUTH_SECRET,
}

// Memoized per-request session read — avoids duplicate JWT decodes
// when multiple server components on the same page need the session
export const getSession = cache(() => getServerSession(authOptions))
