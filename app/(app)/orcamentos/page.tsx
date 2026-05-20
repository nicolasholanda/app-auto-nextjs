import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, ChevronRight, FileText } from 'lucide-react'
import { formatarData, STATUS_CONFIG } from '@/lib/types'
import type { Orcamento } from '@/lib/types'

export default async function OrcamentosPage() {
  const supabase = await createClient()
  const { data: orcamentos } = await supabase
    .from('orcamentos')
    .select('*, cliente:clientes(nome), veiculo:veiculos(placa, marca, modelo)')
    .order('created_at', { ascending: false })

  return (
    <>
      <PageHeader
        title="Orçamentos"
        subtitle={`${orcamentos?.length || 0} cadastrados`}
        actions={
          <Link href="/orcamentos/novo">
            <Button size="sm" className="gap-1">
              <Plus className="h-4 w-4" />
              Novo
            </Button>
          </Link>
        }
      />
      <PageContainer>
        {!orcamentos || orcamentos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <FileText className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="mb-2 text-muted-foreground">
                Nenhum orçamento cadastrado
              </p>
              <Link href="/orcamentos/novo">
                <Button variant="outline" size="sm">
                  Criar primeiro orçamento
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {(orcamentos as Orcamento[]).map((orcamento) => {
              const statusConfig = STATUS_CONFIG[orcamento.status]
              return (
                <Link key={orcamento.id} href={`/orcamentos/${orcamento.id}`}>
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-3 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            #{orcamento.numero}
                          </span>
                          <Badge
                            variant="secondary"
                            className={statusConfig.className}
                          >
                            {statusConfig.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {(orcamento as any).cliente?.nome || '—'}
                        </p>
                        {(orcamento as any).veiculo && (
                          <p className="text-xs text-muted-foreground">
                            {(orcamento as any).veiculo.placa} •{' '}
                            {(orcamento as any).veiculo.marca}{' '}
                            {(orcamento as any).veiculo.modelo}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-muted-foreground">
                          {formatarData(orcamento.created_at)}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </PageContainer>
    </>
  )
}
