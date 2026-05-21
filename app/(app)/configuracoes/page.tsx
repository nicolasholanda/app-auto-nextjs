import { createClient } from '@/lib/supabase/server'
import { ConfiguracoesForm } from './configuracoes-form'

export const dynamic = 'force-dynamic'

export default async function ConfiguracoesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: config } = await supabase
    .from('oficina_config')
    .select('*')
    .eq('user_id', user?.id ?? '')
    .maybeSingle()

  return <ConfiguracoesForm config={config} userId={user?.id ?? ''} />
}
