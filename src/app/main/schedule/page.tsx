import { Metadata } from 'next'
import ScheduleClient from './ScheduleClient'

export const metadata: Metadata = {
  title: 'Anime Schedule — AniStream',
  description: 'Weekly anime airing schedule with countdowns and timezone support',
}

async function getSchedule() {
  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/schedule`, {
    next: { revalidate: 3600 },
  })
  if (!res.ok) return []
  return (await res.json()).data
}

export default async function SchedulePage() {
  const schedule = await getSchedule()
  return <ScheduleClient schedule={schedule} />
}