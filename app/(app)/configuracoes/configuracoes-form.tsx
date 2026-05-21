'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/page-header'
import { PageContainer } from '@/components/page-container'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { AlertCircle, Save, Building2, Phone, MapPin, FileText, ImageIcon, Upload, Trash2, LogOut } from 'lucide-react'
import type { OficinaConfig } from '@/lib/types'
import { maskTelefone, maskCNPJ, validateTelefone, validateCNPJ, initTelefone, initCNPJ, stripMask } from '@/lib/masks'

interface ConfiguracoesFormProps {
  config: OficinaConfig | null
  userId: string
}

function resizeImage(file: File, maxSize = 400): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      let { width, height } = img
      if (width > height) {
        if (width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize }
      } else {
        if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Falha ao processar imagem'))),
        'image/jpeg',
        0.8
      )
    }
    img.onerror = reject
    img.src = objectUrl
  })
}

export function ConfiguracoesForm({ config, userId }: ConfiguracoesFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>(() => ({
    telefone: validateTelefone(config?.telefone || ''),
    cnpj: validateCNPJ(config?.cnpj || ''),
  }))

  const [form, setForm] = useState({
    nome_oficina: config?.nome_oficina || '',
    cnpj: initCNPJ(config?.cnpj),
    telefone: initTelefone(config?.telefone),
    endereco: config?.endereco || '',
    logo_url: config?.logo_url || '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    let masked = value
    if (name === 'telefone') masked = maskTelefone(value)
    else if (name === 'cnpj') masked = maskCNPJ(value)
    setForm((prev) => ({ ...prev, [name]: masked }))
    setFieldErrors((prev) => ({ ...prev, [name]: null }))
    setSuccess(false)
  }

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingLogo(true)
    setError(null)

    try {
      const resized = await resizeImage(file)
      const supabase = createClient()
      const filePath = `${userId}/logo.jpg`

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, resized, { contentType: 'image/jpeg', upsert: true })

      if (uploadError) {
        setError('Erro ao enviar imagem. Verifique as políticas do bucket.')
        return
      }

      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath)

      const versionedUrl = `${publicUrl.split('?')[0]}?v=${Date.now()}`
      setForm((prev) => ({ ...prev, logo_url: versionedUrl }))
    } catch {
      setError('Erro ao processar imagem')
    } finally {
      setUploadingLogo(false)
      e.target.value = ''
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const handleRemoveLogo = () => {
    setForm((prev) => ({ ...prev, logo_url: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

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

    const { error: upsertError } = await supabase
      .from('oficina_config')
      .upsert(
        {
          user_id: userId,
          nome_oficina: form.nome_oficina.trim(),
          cnpj: stripMask(form.cnpj) || null,
          telefone: stripMask(form.telefone) || null,
          endereco: form.endereco.trim() || null,
          logo_url: form.logo_url.trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )

    if (upsertError) {
      setError('Erro ao salvar configurações')
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
    router.refresh()
  }

  return (
    <>
      <PageHeader title="Configurações" subtitle="Dados da sua oficina" />
      <PageContainer>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert>
              <AlertDescription>Configurações salvas com sucesso.</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <Building2 className="h-4 w-4" />
                Dados da Oficina
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome_oficina">Nome da oficina *</Label>
                <Input
                  id="nome_oficina"
                  name="nome_oficina"
                  placeholder="Ex: Oficina do João"
                  value={form.nome_oficina}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cnpj">
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    CNPJ
                  </span>
                </Label>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <Phone className="h-4 w-4" />
                Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <MapPin className="h-4 w-4" />
                Endereço
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="endereco">Endereço completo</Label>
                <Input
                  id="endereco"
                  name="endereco"
                  placeholder="Rua, número, bairro, cidade — UF"
                  value={form.endereco}
                  onChange={handleChange}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium">
                <ImageIcon className="h-4 w-4" />
                Logomarca
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleLogoChange}
              />

              {form.logo_url ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-28 w-full items-center justify-center rounded-lg border bg-muted/30 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.logo_url}
                      alt="Logo da oficina"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex w-full gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingLogo}
                    >
                      {uploadingLogo ? (
                        <Spinner className="mr-2 h-4 w-4" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      {uploadingLogo ? 'Enviando...' : 'Trocar imagem'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveLogo}
                      disabled={uploadingLogo}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 py-8 text-muted-foreground transition-colors hover:bg-muted/40 disabled:opacity-50"
                >
                  {uploadingLogo ? (
                    <Spinner className="h-6 w-6" />
                  ) : (
                    <Upload className="h-6 w-6" />
                  )}
                  <span className="text-sm font-medium">
                    {uploadingLogo ? 'Enviando...' : 'Clique para enviar a logo'}
                  </span>
                  <span className="text-xs">PNG, JPG ou WebP • máx. 400×400px após redimensionamento</span>
                </button>
              )}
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
                Salvar Configurações
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 border-t pt-6">
          <Button
            variant="ghost"
            className="w-full text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            {loggingOut ? 'Saindo...' : 'Sair da conta'}
          </Button>
        </div>
      </PageContainer>
    </>
  )
}
