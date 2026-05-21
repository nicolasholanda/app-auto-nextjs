import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrcamentoDetail } from './orcamento-detail'

interface OrcamentoPageProps {
  params: Promise<{ id: string }>
}

export default async function OrcamentoPage({ params }: OrcamentoPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [orcamentoResult, userResult] = await Promise.all([
    supabase
      .from('orcamentos')
      .select('*, cliente:clientes(*), veiculo:veiculos(*), itens:orcamento_itens(*)')
      .eq('id', id)
      .single(),
    supabase.auth.getUser(),
  ])

  if (!orcamentoResult.data) {
    notFound()
  }

  const { data: oficina } = await supabase
    .from('oficina_config')
    .select('*')
    .eq('user_id', userResult.data.user?.id ?? '')
    .maybeSingle()

  return (
    <OrcamentoDetail orcamento={orcamentoResult.data} oficina={oficina} />
  )
}
