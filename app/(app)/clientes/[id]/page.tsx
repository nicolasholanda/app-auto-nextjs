import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ClienteDetails } from './cliente-details'

interface ClientePageProps {
  params: Promise<{ id: string }>
}

export default async function ClientePage({ params }: ClientePageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: cliente } = await supabase
    .from('clientes')
    .select('*')
    .eq('id', id)
    .single()

  if (!cliente) {
    notFound()
  }

  // Buscar veículos do cliente
  const { data: veiculos } = await supabase
    .from('veiculos')
    .select('*')
    .eq('cliente_id', id)
    .order('placa', { ascending: true })

  // Buscar orçamentos do cliente
  const { data: orcamentos } = await supabase
    .from('orcamentos')
    .select('*')
    .eq('cliente_id', id)
    .order('created_at', { ascending: false })

  return (
    <ClienteDetails
      cliente={cliente}
      veiculos={veiculos || []}
      orcamentos={orcamentos || []}
    />
  )
}
