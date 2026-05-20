import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, ChevronRight, Car, User } from 'lucide-react'
import type { Veiculo, Cliente } from '@/lib/types'

interface VeiculoComCliente extends Veiculo {
  clientes: Cliente
}

export default async function VeiculosPage() {
  const supabase = await createClient()
  const { data: veiculos } = await supabase
    .from('veiculos')
    .select('*, clientes(*)')
    .order('placa', { ascending: true })

  return (
    <>
      <PageHeader
        title="Veículos"
        subtitle={`${veiculos?.length || 0} cadastrados`}
        actions={
          <Link href="/veiculos/novo">
            <Button size="sm" className="gap-1">
              <Plus className="h-4 w-4" />
              Novo
            </Button>
          </Link>
        }
      />
      <PageContainer>
        {!veiculos || veiculos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Car className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="mb-2 text-muted-foreground">
                Nenhum veículo cadastrado
              </p>
              <Link href="/veiculos/novo">
                <Button variant="outline" size="sm">
                  Cadastrar primeiro veículo
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {(veiculos as VeiculoComCliente[]).map((veiculo) => (
              <Link key={veiculo.id} href={`/veiculos/${veiculo.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20">
                      <Car className="h-5 w-5 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">
                        {veiculo.marca} {veiculo.modelo}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="font-mono">{veiculo.placa}</span>
                        {veiculo.ano && <span>• {veiculo.ano}</span>}
                      </div>
                      {veiculo.clientes && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <User className="h-3 w-3" />
                          {veiculo.clientes.nome}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </PageContainer>
    </>
  )
}
