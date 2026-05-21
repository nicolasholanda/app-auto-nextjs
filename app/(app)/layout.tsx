import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BottomNav } from '@/components/bottom-nav'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: config } = await supabase
    .from('oficina_config')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!config) {
    redirect('/onboarding')
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      {children}
      <BottomNav />
    </div>
  )
}
