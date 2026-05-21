'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, ChevronRight } from 'lucide-react'
import { formatarMoeda, formatarData, calcularTotalOrcamento, STATUS_CONFIG } from '@/lib/types'
import type { Orcamento } from '@/lib/types'

interface RecentOrcamentosProps {
  orcamentos: Orcamento[]
}

export function RecentOrcamentos({ orcamentos }: RecentOrcamentosProps) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">
          Orçamentos Recentes
        </h2>
        <Link href="/orcamentos/novo">
          <Button size="sm" className="gap-1">
            <Plus className="h-4 w-4" />
            Novo
          </Button>
        </Link>
      </div>

      {orcamentos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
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
          {orcamentos.map((orcamento) => {
            const statusConfig = STATUS_CONFIG[orcamento.status]
            return (
              <Link key={orcamento.id} href={`/orcamentos/${orcamento.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-3 p-4">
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
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatarData(orcamento.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {formatarMoeda(calcularTotalOrcamento(orcamento))}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}
          
          {orcamentos.length > 0 && (
            <Link href="/orcamentos" className="block">
              <Button variant="ghost" className="w-full text-muted-foreground">
                Ver todos os orçamentos
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
