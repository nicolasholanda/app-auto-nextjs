'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { AlertCircle, Wrench, ArrowRight } from 'lucide-react'
import { maskTelefone, maskCNPJ, validateTelefone, validateCNPJ, stripMask } from '@/lib/masks'

interface OnboardingFormProps {
  userId: string
}

export function OnboardingForm({ userId }: OnboardingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({})

  const [form, setForm] = useState({
    nome_oficina: '',
    cnpj: '',
    telefone: '',
    endereco: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    let masked = value
    if (name === 'telefone') masked = maskTelefone(value)
    else if (name === 'cnpj') masked = maskCNPJ(value)
    setForm((prev) => ({ ...prev, [name]: masked }))
    setFieldErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.nome_oficina.trim()) {
      setError('O nome da oficina é obrigatório')
      return
    }

    const telefoneError = validateTelefone(form.telefone)
    const cnpjError = validateCNPJ(form.cnpj)
    if (telefoneError || cnpjError) {
      setFieldErrors({ telefone: telefoneError, cnpj: cnpjError })
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error: insertError } = await supabase.from('oficina_config').insert({
      user_id: userId,
      nome_oficina: form.nome_oficina.trim(),
      cnpj: stripMask(form.cnpj) || null,
      telefone: stripMask(form.telefone) || null,
      endereco: form.endereco.trim() || null,
    })

    if (insertError) {
      setError('Erro ao salvar configurações. Tente novamente.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <Wrench className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Bem-vindo ao AutoPro
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Configure sua oficina para começar a usar o sistema.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="nome_oficina">Nome da oficina *</Label>
            <Input
              id="nome_oficina"
              name="nome_oficina"
              placeholder="Ex: Oficina do João"
              value={form.nome_oficina}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone / WhatsApp</Label>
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
            <Label htmlFor="cnpj">CNPJ</Label>
            <Input
              id="cnpj"
              name="cnpj"
              placeholder="00.000.000/0001-00"
              value={form.cnpj}
              onChange={handleChange}
              className={fieldErrors.cnpj ? 'border-destructive' : ''}
            />
            {fieldErrors.cnpj && (
              <p className="text-xs text-destructive">{fieldErrors.cnpj}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endereco">Endereço</Label>
            <Input
              id="endereco"
              name="endereco"
              placeholder="Rua, número, bairro, cidade — UF"
              value={form.endereco}
              onChange={handleChange}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Você pode adicionar a logomarca e editar essas informações depois em{' '}
            <span className="font-medium">Configurações</span>.
          </p>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Salvando...
              </>
            ) : (
              <>
                Começar
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
