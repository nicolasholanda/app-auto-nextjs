import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VeiculoDetails } from './veiculo-details'

interface VeiculoPageProps {
  params: Promise<{ id: string }>
}

export default async function VeiculoPage({ params }: VeiculoPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: veiculo } = await supabase
    .from('veiculos')
    .select('*, clientes(*)')
    .eq('id', id)
    .single()

  if (!veiculo) {
    notFound()
  }

  // Buscar orçamentos do veículo
  const { data: orcamentos } = await supabase
    .from('orcamentos')
    .select('*')
    .eq('veiculo_id', id)
    .order('created_at', { ascending: false })

  return (
    <VeiculoDetails
      veiculo={veiculo}
      cliente={veiculo.clientes}
      orcamentos={orcamentos || []}
    />
  )
}
