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
  Phone,
  Mail,
  MapPin,
  FileText,
  Car,
  ChevronRight,
  Plus,
} from 'lucide-react'
import { formatarData, STATUS_CONFIG } from '@/lib/types'
import type { Cliente, Veiculo, Orcamento } from '@/lib/types'
import { maskTelefone, maskCPFCNPJ, validateTelefone, validateCPFCNPJ, initTelefone, initCPFCNPJ, stripMask } from '@/lib/masks'

interface ClienteDetailsProps {
  cliente: Cliente
  veiculos: Veiculo[]
  orcamentos: Orcamento[]
}

export function ClienteDetails({
  cliente,
  veiculos,
  orcamentos,
}: ClienteDetailsProps) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>(() => ({
    telefone: validateTelefone(cliente.telefone || ''),
    cpf_cnpj: validateCPFCNPJ(cliente.cpf_cnpj || ''),
  }))

  const [form, setForm] = useState({
    nome: cliente.nome,
    cpf_cnpj: initCPFCNPJ(cliente.cpf_cnpj),
    telefone: initTelefone(cliente.telefone),
    email: cliente.email || '',
    endereco: cliente.endereco || '',
    observacoes: cliente.observacoes || '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    let masked = value
    if (name === 'telefone') masked = maskTelefone(value)
    else if (name === 'cpf_cnpj') masked = maskCPFCNPJ(value)
    setForm((prev) => ({ ...prev, [name]: masked }))
    setFieldErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSave = async () => {
    setError(null)

    if (!form.nome.trim()) {
      setError('O nome é obrigatório')
      return
    }

    const telefoneError = validateTelefone(form.telefone)
    const cpfCnpjError = validateCPFCNPJ(form.cpf_cnpj)
    if (telefoneError || cpfCnpjError) {
      setFieldErrors({ telefone: telefoneError, cpf_cnpj: cpfCnpjError })
      return
    }

    setLoading(true)

    const supabase = createClient()
    const { error: updateError } = await supabase
      .from('clientes')
      .update({
        nome: form.nome.trim(),
        cpf_cnpj: stripMask(form.cpf_cnpj) || null,
        telefone: stripMask(form.telefone) || null,
        email: form.email.trim() || null,
        endereco: form.endereco.trim() || null,
        observacoes: form.observacoes.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', cliente.id)

    if (updateError) {
      setError('Erro ao atualizar cliente')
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
      .from('clientes')
      .delete()
      .eq('id', cliente.id)

    if (deleteError) {
      setError('Não foi possível excluir o cliente. Verifique se não há orçamentos vinculados.')
      setDeleting(false)
      return
    }

    router.push('/clientes')
    router.refresh()
  }

  return (
    <>
      <PageHeader
        title={cliente.nome}
        subtitle="Detalhes do cliente"
        showBack
        backHref="/clientes"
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

        <Card className="mb-4">
          <CardContent className="space-y-4 pt-6">
            {editing ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome *</Label>
                  <Input
                    id="nome"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf_cnpj">CPF/CNPJ</Label>
                  <Input
                    id="cpf_cnpj"
                    name="cpf_cnpj"
                    value={form.cpf_cnpj}
                    onChange={handleChange}
                    className={fieldErrors.cpf_cnpj ? 'border-destructive' : ''}
                  />
                  {fieldErrors.cpf_cnpj && (
                    <p className="text-xs text-destructive">{fieldErrors.cpf_cnpj}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input
                    id="telefone"
                    name="telefone"
                    type="tel"
                    value={form.telefone}
                    onChange={handleChange}
                    className={fieldErrors.telefone ? 'border-destructive' : ''}
                  />
                  {fieldErrors.telefone && (
                    <p className="text-xs text-destructive">{fieldErrors.telefone}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endereco">Endereço</Label>
                  <Input
                    id="endereco"
                    name="endereco"
                    value={form.endereco}
                    onChange={handleChange}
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
                {cliente.cpf_cnpj && (
                  <p className="text-sm text-muted-foreground">
                    CPF/CNPJ: {initCPFCNPJ(cliente.cpf_cnpj)}
                  </p>
                )}
                {cliente.telefone && (
                  <a
                    href={`tel:${cliente.telefone}`}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {initTelefone(cliente.telefone)}
                  </a>
                )}
                {cliente.email && (
                  <a
                    href={`mailto:${cliente.email}`}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    {cliente.email}
                  </a>
                )}
                {cliente.endereco && (
                  <p className="flex items-start gap-2 text-sm text-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    {cliente.endereco}
                  </p>
                )}
                {cliente.observacoes && (
                  <p className="text-sm text-muted-foreground border-t pt-3 mt-3">
                    {cliente.observacoes}
                  </p>
                )}
                {!cliente.telefone && !cliente.email && !cliente.endereco && !cliente.observacoes && (
                  <p className="text-sm text-muted-foreground">
                    Nenhuma informação adicional cadastrada
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Veículos</CardTitle>
            <Link href={`/veiculos/novo?cliente=${cliente.id}`}>
              <Button variant="ghost" size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Adicionar
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {veiculos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum veículo cadastrado
              </p>
            ) : (
              <div className="space-y-2">
                {veiculos.map((veiculo) => (
                  <Link key={veiculo.id} href={`/veiculos/${veiculo.id}`}>
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                      <Car className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">
                          {veiculo.marca} {veiculo.modelo}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {veiculo.placa}
                          {veiculo.ano && ` • ${veiculo.ano}`}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Orçamentos</CardTitle>
            <Link href={`/orcamentos/novo?cliente=${cliente.id}`}>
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
                  Excluir Cliente
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir cliente?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. Todos os veículos vinculados também serão excluídos.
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
