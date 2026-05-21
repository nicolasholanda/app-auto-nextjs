'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { AlertCircle, Edit, Trash2, User, Car, Phone, Mail } from 'lucide-react'
import {
  formatarData,
  formatarMoeda,
  calcularTotalItens,
  calcularDesconto,
  STATUS_CONFIG,
} from '@/lib/types'
import type { Orcamento, OrcamentoStatus, OficinaConfig } from '@/lib/types'
import { DownloadPDFButton } from './download-pdf-button'
import { initTelefone } from '@/lib/masks'

interface OrcamentoDetailProps {
  orcamento: Orcamento
  oficina: OficinaConfig | null
}

const STATUS_OPTIONS: { value: OrcamentoStatus; label: string }[] = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'aprovado', label: 'Aprovado' },
  { value: 'rejeitado', label: 'Rejeitado' },
  { value: 'concluido', label: 'Concluído' },
]

export function OrcamentoDetail({ orcamento, oficina }: OrcamentoDetailProps) {
  const router = useRouter()
  const [status, setStatus] = useState<OrcamentoStatus>(orcamento.status)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const itens = orcamento.itens || []
  const subtotal = calcularTotalItens(itens)
  const desconto = calcularDesconto(
    subtotal,
    orcamento.desconto_tipo,
    orcamento.desconto_valor
  )
  const total = Math.max(0, subtotal - desconto)
  const statusConfig = STATUS_CONFIG[status]

  const handleStatusChange = async (novoStatus: OrcamentoStatus) => {
    setUpdatingStatus(true)
    setError(null)
    const supabase = createClient()
    const { error: updateError } = await supabase
      .from('orcamentos')
      .update({ status: novoStatus, updated_at: new Date().toISOString() })
      .eq('id', orcamento.id)

    if (updateError) {
      setError('Erro ao atualizar status')
      setUpdatingStatus(false)
      return
    }

    setStatus(novoStatus)
    setUpdatingStatus(false)
    router.refresh()
  }

  const handleDelete = async () => {
    setDeleting(true)
    const supabase = createClient()
    await supabase
      .from('orcamento_itens')
      .delete()
      .eq('orcamento_id', orcamento.id)
    const { error: deleteError } = await supabase
      .from('orcamentos')
      .delete()
      .eq('id', orcamento.id)

    if (deleteError) {
      setError('Erro ao excluir orçamento')
      setDeleting(false)
      return
    }

    router.push('/orcamentos')
    router.refresh()
  }

  return (
    <>
      <PageHeader
        title={`Orçamento #${orcamento.numero}`}
        subtitle={formatarData(orcamento.created_at)}
        showBack
        backHref="/orcamentos"
        actions={
          <div className="flex items-center gap-2">
            <DownloadPDFButton orcamento={orcamento} oficina={oficina} />
            <Link href={`/orcamentos/${orcamento.id}/editar`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        }
      />
      <PageContainer>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="mb-4">
          <CardContent className="flex items-center justify-between pb-4 pt-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge variant="secondary" className={statusConfig.className}>
                {statusConfig.label}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {updatingStatus && <Spinner className="h-4 w-4" />}
              <Select
                value={status}
                onValueChange={(v) =>
                  handleStatusChange(v as OrcamentoStatus)
                }
                disabled={updatingStatus}
              >
                <SelectTrigger className="h-8 w-36 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {orcamento.cliente && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <User className="h-4 w-4" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <Link
                href={`/clientes/${orcamento.cliente_id}`}
                className="font-medium hover:underline"
              >
                {orcamento.cliente.nome}
              </Link>
              {orcamento.cliente.telefone && (
                <a
                  href={`tel:${orcamento.cliente.telefone}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Phone className="h-3 w-3" />
                  {initTelefone(orcamento.cliente.telefone)}
                </a>
              )}
              {orcamento.cliente.email && (
                <a
                  href={`mailto:${orcamento.cliente.email}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Mail className="h-3 w-3" />
                  {orcamento.cliente.email}
                </a>
              )}
            </CardContent>
          </Card>
        )}

        {orcamento.veiculo && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <Car className="h-4 w-4" />
                Veículo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/veiculos/${orcamento.veiculo_id}`}
                className="font-medium hover:underline"
              >
                {orcamento.veiculo.marca} {orcamento.veiculo.modelo}
              </Link>
              <p className="text-sm text-muted-foreground">
                {orcamento.veiculo.placa}
                {orcamento.veiculo.ano && ` • ${orcamento.veiculo.ano}`}
                {orcamento.veiculo.cor && ` • ${orcamento.veiculo.cor}`}
              </p>
              {orcamento.veiculo.km_atual && (
                <p className="text-sm text-muted-foreground">
                  KM: {orcamento.veiculo.km_atual.toLocaleString('pt-BR')}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Itens</CardTitle>
          </CardHeader>
          <CardContent>
            {itens.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Nenhum item cadastrado
              </p>
            ) : (
              <div className="space-y-3">
                {itens.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{item.descricao}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {item.tipo} • {item.quantidade}x{' '}
                        {formatarMoeda(item.valor_unitario)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-medium">
                      {formatarMoeda(item.quantidade * item.valor_unitario)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent className="space-y-2 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatarMoeda(subtotal)}</span>
            </div>
            {desconto > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Desconto
                  {orcamento.desconto_tipo === 'percentual' &&
                    ` (${orcamento.desconto_valor}%)`}
                </span>
                <span className="text-destructive">
                  − {formatarMoeda(desconto)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t pt-2 font-semibold">
              <span>Total</span>
              <span>{formatarMoeda(total)}</span>
            </div>
            <p className="text-right text-xs text-muted-foreground">
              Válido por {orcamento.validade_dias} dia
              {orcamento.validade_dias !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        {orcamento.observacoes && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {orcamento.observacoes}
              </p>
            </CardContent>
          </Card>
        )}

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              className="w-full"
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Excluindo...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir Orçamento
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir orçamento?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. O orçamento #{orcamento.numero}{' '}
                e todos os seus itens serão removidos permanentemente.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageContainer>
    </>
  )
}
