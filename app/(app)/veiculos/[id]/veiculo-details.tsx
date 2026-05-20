'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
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
import {
  AlertCircle,
  Save,
  Trash2,
  User,
  FileText,
  ChevronRight,
  Plus,
  Gauge,
  Palette,
  Calendar,
} from 'lucide-react'
import { formatarData, formatarPlaca, STATUS_CONFIG } from '@/lib/types'
import type { Cliente, Veiculo, Orcamento } from '@/lib/types'

interface VeiculoDetailsProps {
  veiculo: Veiculo
  cliente: Cliente
  orcamentos: Orcamento[]
}

export function VeiculoDetails({
  veiculo,
  cliente,
  orcamentos,
}: VeiculoDetailsProps) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    placa: veiculo.placa,
    marca: veiculo.marca,
    modelo: veiculo.modelo,
    ano: veiculo.ano || '',
    cor: veiculo.cor || '',
    chassi: veiculo.chassi || '',
    km_atual: veiculo.km_atual?.toString() || '',
    observacoes: veiculo.observacoes || '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    if (name === 'placa') {
      setForm((prev) => ({ ...prev, [name]: formatarPlaca(value) }))
    } else {
      setForm((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleSave = async () => {
    setError(null)

    if (!form.placa.trim() || !form.marca.trim() || !form.modelo.trim()) {
      setError('Placa, marca e modelo são obrigatórios')
      return
    }

    setLoading(true)

    const supabase = createClient()
    const { error: updateError } = await supabase
      .from('veiculos')
      .update({
        placa: form.placa.toUpperCase().trim(),
        marca: form.marca.trim(),
        modelo: form.modelo.trim(),
        ano: form.ano.trim() || null,
        cor: form.cor.trim() || null,
        chassi: form.chassi.trim() || null,
        km_atual: form.km_atual ? parseInt(form.km_atual) : null,
        observacoes: form.observacoes.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', veiculo.id)

    if (updateError) {
      setError('Erro ao atualizar veículo')
      setLoading(false)
      return
    }

    setLoading(false)
    setEditing(false)
    router.refresh()
  }

  const handleDelete = async () => {
    setDeleting(true)
    const supabase = createClient()

    const { error: deleteError } = await supabase
      .from('veiculos')
      .delete()
      .eq('id', veiculo.id)

    if (deleteError) {
      setError('Não foi possível excluir o veículo. Verifique se não há orçamentos vinculados.')
      setDeleting(false)
      return
    }

    router.push('/veiculos')
    router.refresh()
  }

  return (
    <>
      <PageHeader
        title={`${veiculo.marca} ${veiculo.modelo}`}
        subtitle={veiculo.placa}
        showBack
        backHref="/veiculos"
        actions={
          editing ? (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(false)}
              >
                Cancelar
              </Button>
              <Button size="sm" onClick={handleSave} disabled={loading}>
                {loading ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
            >
              Editar
            </Button>
          )
        }
      />
      <PageContainer>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Proprietário */}
        <Link href={`/clientes/${cliente.id}`}>
          <Card className="mb-4 transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">Proprietário</p>
                <p className="font-medium text-foreground truncate">
                  {cliente.nome}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        {/* Dados do veículo */}
        <Card className="mb-4">
          <CardContent className="space-y-4 pt-6">
            {editing ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="placa">Placa *</Label>
                    <Input
                      id="placa"
                      name="placa"
                      value={form.placa}
                      onChange={handleChange}
                      className="font-mono uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ano">Ano</Label>
                    <Input
                      id="ano"
                      name="ano"
                      value={form.ano}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="marca">Marca *</Label>
                  <Input
                    id="marca"
                    name="marca"
                    value={form.marca}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="modelo">Modelo *</Label>
                  <Input
                    id="modelo"
                    name="modelo"
                    value={form.modelo}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cor">Cor</Label>
                    <Input
                      id="cor"
                      name="cor"
                      value={form.cor}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="km_atual">KM Atual</Label>
                    <Input
                      id="km_atual"
                      name="km_atual"
                      type="number"
                      value={form.km_atual}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="chassi">Chassi</Label>
                  <Input
                    id="chassi"
                    name="chassi"
                    value={form.chassi}
                    onChange={handleChange}
                    className="font-mono uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="observacoes">Observações</Label>
                  <Textarea
                    id="observacoes"
                    name="observacoes"
                    value={form.observacoes}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  {veiculo.ano && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>Ano: {veiculo.ano}</span>
                    </div>
                  )}
                  {veiculo.cor && (
                    <div className="flex items-center gap-2 text-sm">
                      <Palette className="h-4 w-4 text-muted-foreground" />
                      <span>Cor: {veiculo.cor}</span>
                    </div>
                  )}
                </div>
                {veiculo.km_atual && (
                  <div className="flex items-center gap-2 text-sm">
                    <Gauge className="h-4 w-4 text-muted-foreground" />
                    <span>KM: {veiculo.km_atual.toLocaleString('pt-BR')}</span>
                  </div>
                )}
                {veiculo.chassi && (
                  <p className="text-sm text-muted-foreground font-mono">
                    Chassi: {veiculo.chassi}
                  </p>
                )}
                {veiculo.observacoes && (
                  <p className="text-sm text-muted-foreground border-t pt-3 mt-3">
                    {veiculo.observacoes}
                  </p>
                )}
                {!veiculo.ano && !veiculo.cor && !veiculo.km_atual && !veiculo.chassi && !veiculo.observacoes && (
                  <p className="text-sm text-muted-foreground">
                    Nenhuma informação adicional cadastrada
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Orçamentos do veículo */}
        <Card className="mb-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Orçamentos</CardTitle>
            <Link href={`/orcamentos/novo?cliente=${cliente.id}&veiculo=${veiculo.id}`}>
              <Button variant="ghost" size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Novo
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {orcamentos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum orçamento cadastrado
              </p>
            ) : (
              <div className="space-y-2">
                {orcamentos.map((orcamento) => {
                  const statusConfig = STATUS_CONFIG[orcamento.status]
                  return (
                    <Link key={orcamento.id} href={`/orcamentos/${orcamento.id}`}>
                      <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">
                            Orçamento #{orcamento.numero}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatarData(orcamento.created_at)}
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className={`${statusConfig.className} text-xs`}
                        >
                          {statusConfig.label}
                        </Badge>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ações */}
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
                  Excluir Veículo
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir veículo?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. Não será possível excluir se houver orçamentos vinculados.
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
