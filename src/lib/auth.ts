import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import dbConnect from './db'
import User from '@/models/User'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        await dbConnect()
        const user = await User.findOne({ email: credentials.email.toLowerCase() })
        if (!user) return null
        const valid = await user.comparePassword(credentials.password)
        if (!valid) return null
        return {
          id:      user._id.toString(),
          email:   user.email,
          name:    user.username,
          role:    user.role,
          image:   user.profile_picture,
        }
      },
    }),
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = (user as any).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id   = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
    async signIn({ user, account }) {
      // Create user on first Google sign-in
      if (account?.provider === 'google') {
        await dbConnect()
        const existing = await User.findOne({ email: user.email })
        if (!existing) {
          await User.create({
            username:        user.name?.replace(/\s/g, '_').toLowerCase(),
            email:           user.email,
            password:        Math.random().toString(36),  // random, unused
            profile_picture: user.image,
          })
        }
      }
      return true
    },
  },
  pages: {
    signIn:  '/auth/login',
    error:   '/auth/login',
  },
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },  // 30 days
  secret: process.env.NEXTAUTH_SECRET,
}