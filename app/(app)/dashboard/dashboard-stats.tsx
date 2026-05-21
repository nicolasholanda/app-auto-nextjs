'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Users, Car, FileText, Clock, CheckCircle, BadgeCheck } from 'lucide-react'

interface DashboardStatsProps {
  stats: {
    totalClientes: number
    totalVeiculos: number
    totalOrcamentos: number
    orcamentosPendentes: number
    orcamentosAprovados: number
    orcamentosConcluidos: number
  }
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const items = [
    {
      label: 'Clientes',
      value: stats.totalClientes,
      icon: Users,
      href: '/clientes',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Veículos',
      value: stats.totalVeiculos,
      icon: Car,
      href: '/veiculos',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Orçamentos',
      value: stats.totalOrcamentos,
      icon: FileText,
      href: '/orcamentos',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      label: 'Pendentes',
      value: stats.orcamentosPendentes,
      icon: Clock,
      href: '/orcamentos?status=pendente',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Aprovados',
      value: stats.orcamentosAprovados,
      icon: CheckCircle,
      href: '/orcamentos?status=aprovado',
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Concluídos',
      value: stats.orcamentosConcluidos,
      icon: BadgeCheck,
      href: '/orcamentos?status=concluido',
      color: 'text-teal-600',
      bg: 'bg-teal-50',
    },
  ]

  return (
    <section className="mb-6">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">
        Resumo
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.label} href={item.href}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className={`rounded-lg p-2 ${item.bg}`}>
                    <Icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {item.value}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
