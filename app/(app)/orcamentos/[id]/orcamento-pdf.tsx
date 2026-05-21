import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer'
import {
  calcularTotalItens,
  calcularDesconto,
  formatarMoeda,
  formatarData,
} from '@/lib/types'
import type { Orcamento, OficinaConfig } from '@/lib/types'
import { initTelefone, initCNPJ, initCPFCNPJ } from '@/lib/masks'

const c = {
  navy: '#0f2744',
  blue: '#1d4ed8',
  blueLight: '#dbeafe',
  gray: '#4b5563',
  grayLight: '#9ca3af',
  border: '#e5e7eb',
  rowAlt: '#f8fafc',
  white: '#ffffff',
  red: '#dc2626',
  text: '#111827',
}

const s = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: c.text,
    backgroundColor: c.white,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: c.navy,
    borderBottomStyle: 'solid',
  },
  headerLeft: { flexDirection: 'column' },
  logo: { width: 72, height: 72, marginBottom: 6, objectFit: 'contain' },
  oficinaNome: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    color: c.navy,
    marginBottom: 3,
  },
  oficinaSub: { fontSize: 8, color: c.gray, marginBottom: 1 },
  headerRight: { alignItems: 'flex-end' },
  orcamentoLabel: {
    fontSize: 7,
    color: c.grayLight,
    marginBottom: 2,
    letterSpacing: 1,
  },
  orcamentoNumero: {
    fontSize: 26,
    fontFamily: 'Helvetica-Bold',
    color: c.blue,
    marginBottom: 4,
  },
  orcamentoDate: { fontSize: 8, color: c.gray, marginBottom: 1 },

  // Info box
  infoBox: {
    flexDirection: 'row',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  infoCol: {
    flex: 1,
    padding: 10,
  },
  infoColDivider: {
    borderLeftWidth: 1,
    borderLeftColor: c.border,
  },
  infoColHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  infoColTitle: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: c.navy,
    letterSpacing: 0.5,
  },
  infoLabel: { fontSize: 7, color: c.grayLight, marginBottom: 1 },
  infoValue: { fontSize: 9, color: c.text, marginBottom: 5 },
  infoValueBold: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: c.navy,
    marginBottom: 5,
  },

  // Table
  tableSection: { marginBottom: 6 },
  sectionTitle: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: c.navy,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: c.navy,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 2,
    marginBottom: 1,
  },
  thText: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: c.white },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  tableRowAlt: { backgroundColor: c.rowAlt },
  tdText: { fontSize: 8, color: c.gray },
  tdBold: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: c.text },
  tdRight: { textAlign: 'right' },
  tdCenter: { textAlign: 'center' },
  colTipo: { width: '11%' },
  colDesc: { width: '44%' },
  colQtd: { width: '9%' },
  colUnit: { width: '18%' },
  colSub: { width: '18%' },

  // Totals
  totalsWrapper: { alignItems: 'flex-end', marginTop: 8, marginBottom: 16 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 210,
    marginBottom: 3,
  },
  totalLabel: { fontSize: 8, color: c.gray },
  totalValue: { fontSize: 8, color: c.text },
  totalDiscountValue: { fontSize: 8, color: c.red },
  totalFinalBox: {
    width: 210,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 2,
    borderTopColor: c.navy,
  },
  totalFinalLabel: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: c.navy },
  totalFinalValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: c.blue },

  // Obs box
  obsSection: { marginBottom: 16 },
  obsBox: {
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 3,
    backgroundColor: c.rowAlt,
    padding: 10,
  },
  obsText: { fontSize: 8, color: c.gray, lineHeight: 1.6 },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: c.border,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: { fontSize: 7, color: c.grayLight },
  badge: {
    backgroundColor: c.blueLight,
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  badgeText: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: c.blue },
})

interface OrcamentoPDFProps {
  orcamento: Orcamento
  oficina: OficinaConfig | null
}

export function OrcamentoPDF({ orcamento, oficina }: OrcamentoPDFProps) {
  const itens = orcamento.itens || []
  const subtotal = calcularTotalItens(itens)
  const desconto = calcularDesconto(
    subtotal,
    orcamento.desconto_tipo,
    orcamento.desconto_valor
  )
  const total = Math.max(0, subtotal - desconto)

  const dataEmissao = formatarData(orcamento.created_at)
  const dataValidade = new Date(orcamento.created_at)
  dataValidade.setDate(dataValidade.getDate() + orcamento.validade_dias)
  const dataValidadeStr = formatarData(dataValidade.toISOString())

  const nomeOficina = oficina?.nome_oficina || 'Oficina Mecânica'
  const numFormatado = String(orcamento.numero).padStart(4, '0')

  return (
    <Document
      title={`Orçamento #${numFormatado}`}
      author={nomeOficina}
    >
      <Page size="A4" style={s.page}>

        {/* ── Header ─────────────────────────────────── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            {oficina?.logo_url ? (
              <Image src={oficina.logo_url} style={s.logo} />
            ) : null}
            <Text style={s.oficinaNome}>{nomeOficina}</Text>
            {oficina?.cnpj ? (
              <Text style={s.oficinaSub}>CNPJ: {initCNPJ(oficina.cnpj)}</Text>
            ) : null}
            {oficina?.telefone ? (
              <Text style={s.oficinaSub}>Tel: {initTelefone(oficina.telefone)}</Text>
            ) : null}
            {oficina?.endereco ? (
              <Text style={s.oficinaSub}>{oficina.endereco}</Text>
            ) : null}
          </View>
          <View style={s.headerRight}>
            <Text style={s.orcamentoLabel}>ORÇAMENTO</Text>
            <Text style={s.orcamentoNumero}>#{numFormatado}</Text>
            <Text style={s.orcamentoDate}>Emissão: {dataEmissao}</Text>
            <Text style={s.orcamentoDate}>Validade: {dataValidadeStr}</Text>
          </View>
        </View>

        {/* ── Cliente e Veículo ──────────────────────── */}
        <View style={s.infoBox}>
          <View style={s.infoCol}>
            <View style={s.infoColHeader}>
              <Text style={s.infoColTitle}>CLIENTE</Text>
            </View>
            <Text style={s.infoValueBold}>
              {orcamento.cliente?.nome || '—'}
            </Text>
            {orcamento.cliente?.cpf_cnpj ? (
              <>
                <Text style={s.infoLabel}>CPF / CNPJ</Text>
                <Text style={s.infoValue}>{initCPFCNPJ(orcamento.cliente.cpf_cnpj)}</Text>
              </>
            ) : null}
            {orcamento.cliente?.telefone ? (
              <>
                <Text style={s.infoLabel}>Telefone</Text>
                <Text style={s.infoValue}>{initTelefone(orcamento.cliente.telefone)}</Text>
              </>
            ) : null}
            {orcamento.cliente?.email ? (
              <>
                <Text style={s.infoLabel}>E-mail</Text>
                <Text style={s.infoValue}>{orcamento.cliente.email}</Text>
              </>
            ) : null}
            {orcamento.cliente?.endereco ? (
              <>
                <Text style={s.infoLabel}>Endereço</Text>
                <Text style={s.infoValue}>{orcamento.cliente.endereco}</Text>
              </>
            ) : null}
          </View>

          <View style={[s.infoCol, s.infoColDivider]}>
            <View style={s.infoColHeader}>
              <Text style={s.infoColTitle}>VEICULO</Text>
            </View>
            <Text style={s.infoValueBold}>
              {orcamento.veiculo
                ? `${orcamento.veiculo.marca} ${orcamento.veiculo.modelo}`
                : '—'}
            </Text>
            <Text style={s.infoLabel}>Placa</Text>
            <Text style={s.infoValue}>{orcamento.veiculo?.placa || '—'}</Text>
            {orcamento.veiculo?.ano ? (
              <>
                <Text style={s.infoLabel}>Ano</Text>
                <Text style={s.infoValue}>{orcamento.veiculo.ano}</Text>
              </>
            ) : null}
            {orcamento.veiculo?.cor ? (
              <>
                <Text style={s.infoLabel}>Cor</Text>
                <Text style={s.infoValue}>{orcamento.veiculo.cor}</Text>
              </>
            ) : null}
            {orcamento.veiculo?.km_atual ? (
              <>
                <Text style={s.infoLabel}>Quilometragem</Text>
                <Text style={s.infoValue}>
                  {orcamento.veiculo.km_atual.toLocaleString('pt-BR')} km
                </Text>
              </>
            ) : null}
          </View>
        </View>

        {/* ── Tabela de Itens ────────────────────────── */}
        <View style={s.tableSection}>
          <Text style={s.sectionTitle}>SERVIÇOS E PEÇAS</Text>

          <View style={s.tableHeader}>
            <Text style={[s.thText, s.colTipo]}>Tipo</Text>
            <Text style={[s.thText, s.colDesc]}>Descrição</Text>
            <Text style={[s.thText, s.colQtd, s.tdCenter]}>Qtd.</Text>
            <Text style={[s.thText, s.colUnit, s.tdRight]}>Valor unit.</Text>
            <Text style={[s.thText, s.colSub, s.tdRight]}>Subtotal</Text>
          </View>

          {itens.map((item, index) => (
            <View
              key={item.id}
              style={[s.tableRow, index % 2 !== 0 ? s.tableRowAlt : {}]}
            >
              <Text style={[s.tdText, s.colTipo]}>
                {item.tipo === 'servico' ? 'Serviço' : 'Peça'}
              </Text>
              <Text style={[s.tdBold, s.colDesc]}>{item.descricao}</Text>
              <Text style={[s.tdText, s.colQtd, s.tdCenter]}>
                {item.quantidade}
              </Text>
              <Text style={[s.tdText, s.colUnit, s.tdRight]}>
                {formatarMoeda(item.valor_unitario)}
              </Text>
              <Text style={[s.tdText, s.colSub, s.tdRight]}>
                {formatarMoeda(item.quantidade * item.valor_unitario)}
              </Text>
            </View>
          ))}
        </View>

        {/* ── Totais ─────────────────────────────────── */}
        <View style={s.totalsWrapper}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Subtotal</Text>
            <Text style={s.totalValue}>{formatarMoeda(subtotal)}</Text>
          </View>
          {desconto > 0 ? (
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>
                {orcamento.desconto_tipo === 'percentual'
                  ? `Desconto (${orcamento.desconto_valor}%)`
                  : 'Desconto'}
              </Text>
              <Text style={s.totalDiscountValue}>
                − {formatarMoeda(desconto)}
              </Text>
            </View>
          ) : null}
          <View style={s.totalFinalBox}>
            <Text style={s.totalFinalLabel}>TOTAL</Text>
            <Text style={s.totalFinalValue}>{formatarMoeda(total)}</Text>
          </View>
        </View>

        {/* ── Observações / Garantia ─────────────────── */}
        {orcamento.observacoes ? (
          <View style={s.obsSection}>
            <Text style={s.sectionTitle}>OBSERVAÇÕES E GARANTIA</Text>
            <View style={s.obsBox}>
              <Text style={s.obsText}>{orcamento.observacoes}</Text>
            </View>
          </View>
        ) : null}

        {/* ── Footer ─────────────────────────────────── */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>
            {nomeOficina} • Orçamento #{numFormatado} • {dataEmissao}
          </Text>
          <View style={s.badge}>
            <Text style={s.badgeText}>
              Válido por {orcamento.validade_dias} dia
              {orcamento.validade_dias !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

      </Page>
    </Document>
  )
}
