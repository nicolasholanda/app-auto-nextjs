'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Download } from 'lucide-react'
import type { Orcamento, OficinaConfig } from '@/lib/types'

interface DownloadPDFButtonProps {
  orcamento: Orcamento
  oficina: OficinaConfig | null
}

export function DownloadPDFButton({ orcamento, oficina }: DownloadPDFButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    setLoading(true)
    try {
      const [{ pdf }, { OrcamentoPDF }, { createElement }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./orcamento-pdf'),
        import('react'),
      ])

      const blob = await pdf(
        createElement(OrcamentoPDF, { orcamento, oficina })
      ).toBlob()

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `orcamento-${String(orcamento.numero).padStart(4, '0')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleDownload}
      disabled={loading}
      title="Exportar PDF"
    >
      {loading ? (
        <Spinner className="h-4 w-4" />
      ) : (
        <Download className="h-4 w-4" />
      )}
    </Button>
  )
}
