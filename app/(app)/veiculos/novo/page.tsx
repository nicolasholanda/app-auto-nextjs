'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircle, Save } from 'lucide-react'
import { formatarPlaca } from '@/lib/types'
import type { Cliente } from '@/lib/types'

export default function NovoVeiculoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preSelectedCliente = searchParams.get('cliente')

  const [loading, setLoading] = useState(false)
  const [loadingClientes, setLoadingClientes] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [clientes, setClientes] = useState<Cliente[]>([])

  const [form, setForm] = useState({
    cliente_id: preSelectedCliente || '',
    placa: '',
    marca: '',
    modelo: '',
    ano: '',
    cor: '',
    chassi: '',
    km_atual: '',
    observacoes: '',
  })

  useEffect(() => {
    const fetchClientes = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('clientes')
        .select('*')
        .order('nome', { ascending: true })

      setClientes(data || [])
      setLoadingClientes(false)
    }
    fetchClientes()
  }, [])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.cliente_id) {
      setError('Selecione um cliente')
      return
    }

    if (!form.placa.trim()) {
      setError('A placa é obrigatória')
      return
    }

    if (!form.marca.trim() || !form.modelo.trim()) {
      setError('Marca e modelo são obrigatórios')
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

    const { error: insertError } = await supabase.from('veiculos').insert({
      user_id: user.id,
      cliente_id: form.cliente_id,
      placa: form.placa.toUpperCase().trim(),
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      ano: form.ano.trim() || null,
      cor: form.cor.trim() || null,
      chassi: form.chassi.trim() || null,
      km_atual: form.km_atual ? parseInt(form.km_atual) : null,
      observacoes: form.observacoes.trim() || null,
    })

    if (insertError) {
      if (insertError.message.includes('unique') || insertError.message.includes('duplicate')) {
        setError('Já existe um veículo com esta placa')
      } else {
        setError('Erro ao cadastrar veículo')
      }
      setLoading(false)
      return
    }

    router.push('/veiculos')
    router.refresh()
  }

  if (loadingClientes) {
    return (
      <>
        <PageHeader title="Novo Veículo" showBack backHref="/veiculos" />
        <PageContainer loading />
      </>
    )
  }

  return (
    <>
      <PageHeader title="Novo Veículo" showBack backHref="/veiculos" />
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
                <Label htmlFor="cliente_id">Cliente *</Label>
                <Select
                  value={form.cliente_id}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, cliente_id: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((cliente) => (
                      <SelectItem key={cliente.id} value={cliente.id}>
                        {cliente.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {clientes.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Nenhum cliente cadastrado. Cadastre um cliente primeiro.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="placa">Placa *</Label>
                  <Input
                    id="placa"
                    name="placa"
                    placeholder="ABC-1234"
                    value={form.placa}
                    onChange={handleChange}
                    className="font-mono uppercase"
                    maxLength={8}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ano">Ano</Label>
                  <Input
                    id="ano"
                    name="ano"
                    placeholder="2024"
                    value={form.ano}
                    onChange={handleChange}
                    maxLength={9}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="marca">Marca *</Label>
                <Input
                  id="marca"
                  name="marca"
                  placeholder="Ex: Fiat, Volkswagen, Chevrolet"
                  value={form.marca}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo *</Label>
                <Input
                  id="modelo"
                  name="modelo"
                  placeholder="Ex: Uno, Gol, Onix"
                  value={form.modelo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cor">Cor</Label>
                  <Input
                    id="cor"
                    name="cor"
                    placeholder="Ex: Prata"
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
                    placeholder="50000"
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
                  placeholder="Número do chassi"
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
                  placeholder="Informações adicionais..."
                  value={form.observacoes}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <div className="mt-4">
            <Button
              type="submit"
              className="w-full"
              disabled={loading || clientes.length === 0}
            >
              {loading ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Veículo
                </>
              )}
            </Button>
          </div>
        </form>
      </PageContainer>
    </>
  )
}
