'use client'
import { cn } from '@/lib/utils'

interface SidebarProps {
  children:  React.ReactNode
  className?: string
}

export function Sidebar({ children, className }: SidebarProps) {
  return (
    <aside className={cn(
      'w-64 flex-shrink-0 bg-[#111827] border border-white/5 rounded-xl p-5 h-fit sticky top-20',
      className,
    )}>
      {children}
    </aside>
  )
}
