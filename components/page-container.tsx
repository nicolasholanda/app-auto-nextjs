'use client'

import { cn } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'

interface PageContainerProps {
  children: React.ReactNode
  className?: string
  loading?: boolean
}

export function PageContainer({
  children,
  className,
  loading = false,
}: PageContainerProps) {
  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    )
  }

  return (
    <main className={cn('flex-1 px-4 pb-20 pt-4', className)}>
      <div className="mx-auto max-w-lg">{children}</div>
    </main>
  )
}
