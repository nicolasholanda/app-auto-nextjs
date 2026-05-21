import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { DashboardStats } from './dashboard-stats'
import { RecentOrcamentos } from './recent-orcamentos'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Buscar configuração da oficina
  const { data: config } = await supabase
    .from('oficina_config')
    .select('*')
    .eq('user_id', user!.id)
    .single()

  // Buscar estatísticas
  const [clientesResult, veiculosResult, orcamentosResult] = await Promise.all([
    supabase.from('clientes').select('id', { count: 'exact', head: true }),
    supabase.from('veiculos').select('id', { count: 'exact', head: true }),
    supabase.from('orcamentos').select('*, itens:orcamento_itens(quantidade, valor_unitario)').order('created_at', { ascending: false }),
  ])

  const orcamentos = orcamentosResult.data || []
  const stats = {
    totalClientes: clientesResult.count || 0,
    totalVeiculos: veiculosResult.count || 0,
    totalOrcamentos: orcamentos.length,
    orcamentosPendentes: orcamentos.filter((o) => o.status === 'pendente').length,
    orcamentosAprovados: orcamentos.filter((o) => o.status === 'aprovado').length,
    orcamentosConcluidos: orcamentos.filter((o) => o.status === 'concluido').length,
  }

  return (
    <>
      <PageHeader
        title={config?.nome_oficina || 'AutoPro'}
        subtitle="Painel de Controle"
      />
      <PageContainer>
        <DashboardStats stats={stats} />
        <RecentOrcamentos orcamentos={orcamentos.slice(0, 3)} />
      </PageContainer>
    </>
  )
}
