import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const { data: config } = await supabase
      .from('oficina_config')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle()

    redirect(config ? '/dashboard' : '/onboarding')
  } else {
    redirect('/auth/login')
  }
}
