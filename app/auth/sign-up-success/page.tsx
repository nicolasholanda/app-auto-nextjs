import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Car, Mail, CheckCircle } from 'lucide-react'

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
            <Car className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">AutoPro</h1>
        </div>

        <Card>
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent">
              <CheckCircle className="h-6 w-6 text-accent-foreground" />
            </div>
            <CardTitle className="text-xl">Conta criada!</CardTitle>
            <CardDescription>
              Verifique seu email para ativar sua conta
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted p-4 text-center">
              <Mail className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Enviamos um link de confirmação para o seu email. Clique no link para ativar sua conta.
              </p>
            </div>

            <Link href="/auth/login" className="block">
              <Button variant="outline" className="w-full">
                Voltar para o login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
