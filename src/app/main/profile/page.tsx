import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ProfileClient from './ProfileClient'
import dbConnect from '@/lib/db'
import User from '@/models/User'

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  await dbConnect()
  const user = await User.findById(session.user.id)
    .populate('watchlist', 'title slug poster_url status type')
    .populate('favorites', 'title slug poster_url status type')
    .lean()

  if (!user) redirect('/')

  return <ProfileClient user={JSON.parse(JSON.stringify(user))} />
}