'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { AlertCircle, Save } from 'lucide-react'
import { maskTelefone, maskCPFCNPJ, validateTelefone, validateCPFCNPJ, stripMask } from '@/lib/masks'

export default function NovoClientePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({})

  const [form, setForm] = useState({
    nome: '',
    cpf_cnpj: '',
    telefone: '',
    email: '',
    endereco: '',
    observacoes: '',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Você precisa estar logado')
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase.from('clientes').insert({
      user_id: user.id,
      nome: form.nome.trim(),
      cpf_cnpj: stripMask(form.cpf_cnpj) || null,
      telefone: stripMask(form.telefone) || null,
      email: form.email.trim() || null,
      endereco: form.endereco.trim() || null,
      observacoes: form.observacoes.trim() || null,
    })

    if (insertError) {
      setError('Erro ao cadastrar cliente')
      setLoading(false)
      return
    }

    router.push('/clientes')
    router.refresh()
  }

  return (
    <>
      <PageHeader title="Novo Cliente" showBack backHref="/clientes" />
      <PageContainer>
        <form onSubmit={handleSubmit}>
          <Card>
            <CardContent className="space-y-4 pt-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  name="nome"
                  placeholder="Nome completo"
                  value={form.nome}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf_cnpj">CPF/CNPJ</Label>
                <Input
                  id="cpf_cnpj"
                  name="cpf_cnpj"
                  placeholder="000.000.000-00"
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
                  placeholder="(00) 00000-0000"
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
                  type="email"
                  placeholder="email@exemplo.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endereco">Endereço</Label>
                <Input
                  id="endereco"
                  name="endereco"
                  placeholder="Rua, número, bairro, cidade"
                  value={form.endereco}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  name="observacoes"
                  placeholder="Informações adicionais..."
                  value={form.observacoes}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <div className="mt-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Cliente
                </>
              )}
            </Button>
          </div>
        </form>
      </PageContainer>
    </>
  )
}
