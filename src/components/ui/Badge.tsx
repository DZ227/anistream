import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'ongoing' | 'completed' | 'upcoming' | 'genre' | 'type'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  default:   'bg-white/10 text-white/80',
  ongoing:   'bg-green-500/20 text-green-400 border border-green-500/30',
  completed: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  upcoming:  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  genre:     'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
  type:      'bg-purple-500/20 text-purple-300 border border-purple-500/30',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
      variants[variant],
      className,
    )}>
      {children}
    </span>
  )
}

export function statusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'Ongoing':   return 'ongoing'
    case 'Completed': return 'completed'
    case 'Upcoming':  return 'upcoming'
    default:          return 'default'
  }
}
