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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircle, Save, Plus, Trash2 } from 'lucide-react'
import { formatarMoeda } from '@/lib/types'
import type { Cliente, Veiculo, ItemTipo, DescontoTipo } from '@/lib/types'

interface ItemForm {
  tipo: ItemTipo
  descricao: string
  quantidade: string
  valor_unitario: string
}

function itemVazio(): ItemForm {
  return { tipo: 'servico', descricao: '', quantidade: '1', valor_unitario: '' }
}

export default function NovoOrcamentoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preSelectedCliente = searchParams.get('cliente')

  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [loadingVeiculos, setLoadingVeiculos] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])

  const [clienteId, setClienteId] = useState(preSelectedCliente || '')
  const [veiculoId, setVeiculoId] = useState('')
  const [itens, setItens] = useState<ItemForm[]>([itemVazio()])
  const [descontoTipo, setDescontoTipo] = useState<DescontoTipo>('percentual')
  const [descontoValor, setDescontoValor] = useState('')
  const [validadeDias, setValidadeDias] = useState('30')
  const [observacoes, setObservacoes] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('clientes')
        .select('*')
        .order('nome', { ascending: true })
      setClientes(data || [])

      if (preSelectedCliente) {
        const { data: veiculosData } = await supabase
          .from('veiculos')
          .select('*')
          .eq('cliente_id', preSelectedCliente)
          .order('placa', { ascending: true })
        setVeiculos(veiculosData || [])
      }

      setLoadingData(false)
    }
    fetchData()
  }, [])

  const handleClienteChange = async (novoClienteId: string) => {
    setClienteId(novoClienteId)
    setVeiculoId('')
    if (!novoClienteId) {
      setVeiculos([])
      return
    }
    setLoadingVeiculos(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('veiculos')
      .select('*')
      .eq('cliente_id', novoClienteId)
      .order('placa', { ascending: true })
    setVeiculos(data || [])
    setLoadingVeiculos(false)
  }

  const addItem = () => setItens((prev) => [...prev, itemVazio()])

  const removeItem = (index: number) =>
    setItens((prev) => prev.filter((_, i) => i !== index))

  const updateItem = (index: number, field: keyof ItemForm, value: string) =>
    setItens((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )

  const itensCalculados = itens.map((item) => ({
    ...item,
    quantidade: parseFloat(item.quantidade) || 0,
    valor_unitario: parseFloat(item.valor_unitario) || 0,
  }))

  const subtotal = itensCalculados.reduce(
    (acc, item) => acc + item.quantidade * item.valor_unitario,
    0
  )
  const desconto =
    descontoTipo === 'percentual'
      ? subtotal * ((parseFloat(descontoValor) || 0) / 100)
      : parseFloat(descontoValor) || 0
  const total = Math.max(0, subtotal - desconto)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!clienteId) {
      setError('Selecione um cliente')
      return
    }
    if (!veiculoId) {
      setError('Selecione um veículo')
      return
    }
    const itensValidos = itensCalculados.filter((item) => item.descricao.trim())
    if (itensValidos.length === 0) {
      setError('Adicione ao menos um item com descrição')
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

    const { data: orcamento, error: insertError } = await supabase
      .from('orcamentos')
      .insert({
        user_id: user.id,
        cliente_id: clienteId,
        veiculo_id: veiculoId,
        status: 'pendente',
        desconto_tipo: descontoTipo,
        desconto_valor: parseFloat(descontoValor) || 0,
        validade_dias: parseInt(validadeDias) || 30,
        observacoes: observacoes.trim() || null,
      })
      .select()
      .single()

    if (insertError || !orcamento) {
      setError('Erro ao criar orçamento')
      setLoading(false)
      return
    }

    const { error: itensError } = await supabase.from('orcamento_itens').insert(
      itensValidos.map((item) => ({
        orcamento_id: orcamento.id,
        tipo: item.tipo,
        descricao: item.descricao.trim(),
        quantidade: item.quantidade,
        valor_unitario: item.valor_unitario,
      }))
    )

    if (itensError) {
      setError('Erro ao salvar itens do orçamento')
      setLoading(false)
      return
    }

    router.push(`/orcamentos/${orcamento.id}`)
    router.refresh()
  }

  if (loadingData) {
    return (
      <>
        <PageHeader title="Novo Orçamento" showBack backHref="/orcamentos" />
        <PageContainer loading>{null}</PageContainer>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Novo Orçamento" showBack backHref="/orcamentos" />
      <PageContainer>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Cliente e Veículo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <Select value={clienteId} onValueChange={handleClienteChange}>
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

              <div className="space-y-2">
                <Label>Veículo *</Label>
                <Select
                  value={veiculoId}
                  onValueChange={setVeiculoId}
                  disabled={!clienteId || loadingVeiculos}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        loadingVeiculos
                          ? 'Carregando...'
                          : !clienteId
                          ? 'Selecione um cliente primeiro'
                          : veiculos.length === 0
                          ? 'Nenhum veículo cadastrado'
                          : 'Selecione o veículo'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {veiculos.map((veiculo) => (
                      <SelectItem key={veiculo.id} value={veiculo.id}>
                        {veiculo.placa} — {veiculo.marca} {veiculo.modelo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-medium">Itens</CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-1"
                onClick={addItem}
              >
                <Plus className="h-4 w-4" />
                Adicionar
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {itens.map((item, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-lg border p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Item {index + 1}
                    </span>
                    {itens.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(index)}
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select
                      value={item.tipo}
                      onValueChange={(v) => updateItem(index, 'tipo', v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="servico">Serviço</SelectItem>
                        <SelectItem value="peca">Peça</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Descrição *</Label>
                    <Input
                      placeholder="Ex: Troca de óleo, Pastilha de freio..."
                      value={item.descricao}
                      onChange={(e) =>
                        updateItem(index, 'descricao', e.target.value)
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Qtd.</Label>
                      <Input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={item.quantidade}
                        onChange={(e) =>
                          updateItem(index, 'quantidade', e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Valor unit. (R$)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0,00"
                        value={item.valor_unitario}
                        onChange={(e) =>
                          updateItem(index, 'valor_unitario', e.target.value)
                        }
                      />
                    </div>
                  </div>

                  {item.descricao && (
                    <p className="text-right text-sm text-muted-foreground">
                      Subtotal:{' '}
                      <span className="font-medium text-foreground">
                        {formatarMoeda(
                          (parseFloat(item.quantidade) || 0) *
                            (parseFloat(item.valor_unitario) || 0)
                        )}
                      </span>
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">Desconto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select
                  value={descontoTipo}
                  onValueChange={(v) => setDescontoTipo(v as DescontoTipo)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentual">Percentual (%)</SelectItem>
                    <SelectItem value="valor">Valor fixo (R$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>
                  {descontoTipo === 'percentual' ? 'Desconto (%)' : 'Desconto (R$)'}
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={descontoValor}
                  onChange={(e) => setDescontoValor(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatarMoeda(subtotal)}</span>
              </div>
              {desconto > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Desconto</span>
                  <span className="text-destructive">
                    − {formatarMoeda(desconto)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Total</span>
                <span>{formatarMoeda(total)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium">
                Outras informações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="validade_dias">Validade (dias)</Label>
                <Input
                  id="validade_dias"
                  type="number"
                  min="1"
                  value={validadeDias}
                  onChange={(e) => setValidadeDias(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  placeholder="Condições, garantia, informações adicionais..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Salvar Orçamento
              </>
            )}
          </Button>
        </form>
      </PageContainer>
    </>
  )
}
