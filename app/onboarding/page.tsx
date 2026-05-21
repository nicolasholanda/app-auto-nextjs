import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OnboardingForm } from './onboarding-form'

export default async function OnboardingPage() {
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

  if (config) {
    redirect('/dashboard')
  }

  return <OnboardingForm userId={user.id} />
}
