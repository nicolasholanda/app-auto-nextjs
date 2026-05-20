import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { EditarOrcamentoForm } from './editar-form'

interface EditarOrcamentoPageProps {
  params: Promise<{ id: string }>
}

export default async function EditarOrcamentoPage({
  params,
}: EditarOrcamentoPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [orcamentoResult, clientesResult] = await Promise.all([
    supabase
      .from('orcamentos')
      .select('*, itens:orcamento_itens(*)')
      .eq('id', id)
      .single(),
    supabase.from('clientes').select('*').order('nome', { ascending: true }),
  ])

  if (!orcamentoResult.data) {
    notFound()
  }

  const { data: veiculos } = await supabase
    .from('veiculos')
    .select('*')
    .eq('cliente_id', orcamentoResult.data.cliente_id)
    .order('placa', { ascending: true })

  return (
    <EditarOrcamentoForm
      orcamento={orcamentoResult.data}
      clientes={clientesResult.data || []}
      veiculosIniciais={veiculos || []}
    />
  )
}
