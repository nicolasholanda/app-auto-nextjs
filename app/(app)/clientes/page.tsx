import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, ChevronRight, User, Phone, Mail } from 'lucide-react'
import type { Cliente } from '@/lib/types'
import { initTelefone } from '@/lib/masks'

export default async function ClientesPage() {
  const supabase = await createClient()
  const { data: clientes } = await supabase
    .from('clientes')
    .select('*')
    .order('nome', { ascending: true })

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle={`${clientes?.length || 0} cadastrados`}
        actions={
          <Link href="/clientes/novo">
            <Button size="sm" className="gap-1">
              <Plus className="h-4 w-4" />
              Novo
            </Button>
          </Link>
        }
      />
      <PageContainer>
        {!clientes || clientes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <User className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="mb-2 text-muted-foreground">
                Nenhum cliente cadastrado
              </p>
              <Link href="/clientes/novo">
                <Button variant="outline" size="sm">
                  Cadastrar primeiro cliente
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {clientes.map((cliente: Cliente) => (
              <Link key={cliente.id} href={`/clientes/${cliente.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {cliente.nome}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        {cliente.telefone && (
                          <span className="flex items-center gap-1 truncate">
                            <Phone className="h-3 w-3" />
                            {initTelefone(cliente.telefone)}
                          </span>
                        )}
                        {cliente.email && (
                          <span className="flex items-center gap-1 truncate">
                            <Mail className="h-3 w-3" />
                            {cliente.email}
                          </span>
                        )}
                      </div>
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
