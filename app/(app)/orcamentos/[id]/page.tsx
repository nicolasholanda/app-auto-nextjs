import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrcamentoDetail } from './orcamento-detail'

interface OrcamentoPageProps {
  params: Promise<{ id: string }>
}

export default async function OrcamentoPage({ params }: OrcamentoPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: orcamento } = await supabase
    .from('orcamentos')
    .select('*, cliente:clientes(*), veiculo:veiculos(*), itens:orcamento_itens(*)')
    .eq('id', id)
    .single()

  if (!orcamento) {
    notFound()
  }

  return <OrcamentoDetail orcamento={orcamento} />
}
