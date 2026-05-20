# AutoPro — Sistema de Controle de Oficina Mecânica — Especificação Técnica

> **Nome do app:** AutoPro
> **Escopo:** app mobile (Android) que substitui o uso de planilha Excel para geração de orçamentos por um mecânico autônomo.
> **Documento:** especificação técnica para implementação via Claude Code.

---

## 1. Visão Geral

### 1.1 Problema
Um mecânico autônomo gera orçamentos editando uma planilha Excel diretamente no celular. Editar planilha em telas pequenas é lento e propenso a erros (apagar fórmulas, desalinhar células, etc.).

### 1.2 Solução
Aplicativo Android nativo (via React Native / Expo) que:
- Substitui a planilha por formulários otimizados para mobile.
- Armazena clientes, veículos e orçamentos localmente.
- Gera PDF do orçamento no mesmo formato visual da planilha original.
- Compartilha o PDF via WhatsApp em um toque.
- Apresenta um dashboard financeiro com KPIs relevantes.

### 1.3 Princípios de Design
1. **Custo zero inicial**: nenhuma dependência paga, sem backend, sem hospedagem.
2. **Mobile-first real**: telas pensadas para uso com uma mão, em pé na oficina, com luz forte/baixa.
3. **Offline-first**: tudo funciona sem internet (exceto envio via WhatsApp).
4. **Extensível**: arquitetura preparada para receber backend, autenticação, multi-tenant e sincronização no futuro sem reescrita.
5. **Idioma único**: pt-BR em toda a UI e nos textos do PDF.

### 1.4 Não-objetivos (MVP)
- Autenticação / múltiplos usuários.
- Backend / sincronização entre dispositivos.
- Controle de estoque, ordens de serviço, agenda.
- Emissão fiscal (NF-e, NFC-e, NFS-e).
- Suporte a iOS (mas o stack permite no futuro sem custo adicional).

---

## 2. Análise da Planilha Original

Estrutura extraída da planilha `Planilha_orçamento_1.xlsx`:

| Seção | Campos |
|---|---|
| **Cabeçalho (Oficina)** | Logo, nome da oficina (implícito no topo) |
| **Dados do cliente** | NOME, CONTATO, VEÍCULO (MODELO), PLACA |
| **Operação** | Vendedor, Condições de pagamento |
| **Itens (tabela)** | Quantidade, Descrição, Preço unitário, Total da linha |
| **Cálculos** | Total da linha = `Quantidade × Preço unitário`; Total geral = `SUM(linhas)` |
| **Capacidade** | Até 11 linhas de itens na planilha original (no app: sem limite) |
| **Rodapé** | Data do orçamento, texto fixo "Este é um orçamento das mercadorias designadas para realização do serviço.", Observações (livre), Garantia dos serviços (default: "3 MESES") |

**Decisões de modelagem derivadas:**
- O app **não impõe limite** de itens (limitação artificial da planilha).
- `Vendedor` no MVP é sempre o próprio mecânico (uma string única configurada na oficina), mas o modelo de dados já comporta vários no futuro.
- `Condições de pagamento` é texto livre (ex: "À vista 5% desc.", "2x sem juros", "PIX").
- `Garantia` é texto livre com default configurável (no cadastro da oficina).
- `Observações` é texto livre multilinha.

---

## 3. Stack Tecnológica

| Camada | Escolha | Versão | Justificativa |
|---|---|---|---|
| **Framework** | **Expo SDK** | `~55.0.25` | SDK 55 estável (fev/2026); inclui RN 0.83. SDK 56 ainda em beta — não usar. Gera APK Android via EAS Build no plano free. |
| **Runtime** | React Native | `0.83.0` | Bundled com Expo SDK 55. |
| **UI lib core** | React | `19.0.0` | Bundled com RN 0.83. |
| **Linguagem** | TypeScript (strict) | `~5.9.3` | TS 6.0 saiu mar/2026, mas SDK 55 foi gerado antes — ficar no 5.9 evita surpresas. |
| **Navegação** | **Expo Router** (file-based) | `~55.0.0` | Padrão atual do Expo; rotas tipadas; deep-linking grátis. |
| **UI** | **React Native Paper** (Material 3) | `^5.15.2` | Acessível, dark mode pronto, baixo setup. |
| **Banco local** | **expo-sqlite** + **Drizzle ORM** | `~55.0.0` / `^0.45.2` | SQL relacional; Drizzle 1.0 ainda em RC, fica no 0.45 estável. |
| **Estado global** | **Zustand** | `^5.0.13` | Leve, sem boilerplate. |
| **Formulários** | **react-hook-form** + **zod** v4 | `^7.60.0` / `^4.4.3` | Zod 4 é ~14× mais rápido que v3 e estável desde mai/2025. |
| **PDF** | **expo-print** (HTML → PDF nativo) | `~55.0.0` | Sem deps nativas extras. |
| **Compartilhamento** | **expo-sharing** + `Linking` | `~55.0.0` | Share sheet nativo + deep-link `whatsapp://`. |
| **Imagens** | **expo-image-picker** + **expo-file-system** | `~55.0.0` | Logo da oficina armazenada localmente. |
| **Datas** | **date-fns** + locale pt-BR | `^4.2.1` | Tree-shakeable. |
| **Máscaras** | **react-native-mask-input** | `^1.2.3` | Placa, telefone, CPF/CNPJ. |
| **Gráficos** | **react-native-gifted-charts** | `^1.4.77` | Charts para o dashboard. |
| **Background jobs** | **expo-background-fetch** + **expo-task-manager** | `~55.0.0` | Backup automático diário (Seção 13). |
| **Criptografia** | **@noble/ciphers** + **@noble/hashes** | `^2.2.0` / `^2.2.0` | AES-256-GCM em JS puro, auditado; precisa polyfill de `getRandomValues` (resolvido por `expo-crypto`). |
| **Keystore seguro** | **expo-secure-store** | `~55.0.0` | Backed pelo Android Keystore (hardware-backed). |
| **Build** | **EAS Build** (plano free) | latest CLI | Gera `.apk` para distribuição direta. |

### 3.1 Dependências NPM — Versões Fixadas (maio/2026)

> **Princípio:** pacotes `expo-*` são instalados via `npx expo install <pkg>` (que pina automaticamente a versão compatível com o SDK escolhido). Pacotes de terceiros são pinados explicitamente abaixo. Versões verificadas em maio/2026 — Claude Code pode estar com training data desatualizado, então **use exatamente estas versões** para o setup inicial.

**`package.json` (referência):**

```json
{
  "dependencies": {
    "expo": "~55.0.25",
    "expo-router": "~55.0.0",
    "expo-sqlite": "~55.0.0",
    "expo-print": "~55.0.0",
    "expo-sharing": "~55.0.0",
    "expo-file-system": "~55.0.0",
    "expo-image-picker": "~55.0.0",
    "expo-document-picker": "~55.0.0",
    "expo-status-bar": "~55.0.0",
    "expo-constants": "~55.0.0",
    "expo-localization": "~55.0.0",
    "expo-background-fetch": "~55.0.0",
    "expo-task-manager": "~55.0.0",
    "expo-secure-store": "~55.0.0",
    "expo-crypto": "~55.0.0",
    "expo-build-properties": "~55.0.0",
    "expo-linear-gradient": "~55.0.0",

    "react": "19.0.0",
    "react-native": "0.83.0",
    "react-native-safe-area-context": "5.4.0",
    "react-native-screens": "4.11.0",
    "react-native-gesture-handler": "2.20.0",
    "react-native-reanimated": "3.18.0",
    "react-native-svg": "15.10.0",

    "react-native-paper": "^5.15.2",
    "react-native-mask-input": "^1.2.3",
    "react-native-gifted-charts": "^1.4.77",

    "drizzle-orm": "^0.45.2",

    "zustand": "^5.0.13",
    "zod": "^4.4.3",
    "react-hook-form": "^7.60.0",
    "@hookform/resolvers": "^5.1.1",

    "@noble/ciphers": "^2.2.0",
    "@noble/hashes": "^2.2.0",

    "date-fns": "^4.2.1",
    "@expo/vector-icons": "^14.1.0"
  },
  "devDependencies": {
    "typescript": "~5.9.3",
    "@types/react": "~19.0.0",
    "drizzle-kit": "^0.31.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.5",
    "@types/jest": "^29.5.13"
  }
}
```

**Observações críticas:**

1. **Versões de pacotes `react-native-*` não-Expo** (safe-area-context, screens, gesture-handler, reanimated, svg): use `npx expo install <pkg>` — o CLI ajusta automaticamente para a versão compatível com o SDK 55. Os valores acima são apenas referência aproximada; o que vale é o que `expo install` resolver.

2. **`@noble/ciphers` em React Native**: a lib precisa de `global.crypto.getRandomValues` disponível. Isso é resolvido importando `expo-crypto` no entry point do app (`app/_layout.tsx`):
   ```typescript
   import 'expo-crypto'; // installs polyfill on global
   ```

3. **Zod 4** (não Zod 3): a v4 é estável desde mai/2025 e é ~14× mais rápida em parsing. A API tem pequenas diferenças (e.g. `z.string().email()` ainda funciona; `z.email()` é a forma recomendada agora). Claude Code deve usar a API da v4.

4. **Drizzle 1.0 está em RC** — manter no 0.45.x estável até a 1.0 sair (não vale assumir risco para o app do amigo).

5. **TypeScript 5.9.x** (não 6.0): o TS 6 saiu em mar/2026 e ~95% dos códigos compilam, mas o template do SDK 55 foi gerado antes disso. Para evitar surpresas, fica no 5.9 até o Expo atualizar oficialmente.

6. **React Native 0.83** vem bundled com SDK 55. SDK 56 (RN 0.85) ainda é beta — ignorar até estabilizar.

### 3.2 Justificativa: por que não as alternativas
- **PWA puro**: limitações em share nativo, ícone na home, acesso a arquivos. Pior UX.
- **Kotlin nativo**: alto custo de desenvolvimento, dev não escolheu esse caminho.
- **Flutter**: exigiria aprender Dart, sem ganho significativo no MVP.
- **AsyncStorage / MMKV puro**: ruim para queries relacionais (cliente → veículos → orçamentos). SQLite ganha de longe.
- **WatermelonDB / Realm**: overkill p/ um single-user app; complicam migração futura p/ backend SQL.

### 3.3 Convenções de Código (regra dura)

> **Separação total entre código e UI.** O app é apresentado em **pt-BR fixo**, mas **nenhum identificador em português** existe no código.

| Item | Convenção | Exemplo |
|---|---|---|
| Nomes de arquivos/pastas | `kebab-case` em **inglês** | `budget.service.ts`, `client-repository.ts` |
| Tipos / interfaces / classes | `PascalCase` em inglês | `Budget`, `BudgetStatus`, `WorkshopRepository` |
| Variáveis / funções | `camelCase` em inglês | `calculateLineTotal`, `monthlyRevenue` |
| Constantes (true const) | `SCREAMING_SNAKE_CASE` em inglês | `DEFAULT_WARRANTY`, `BACKUP_FILE_VERSION` |
| Componentes React | `PascalCase` em inglês | `BudgetItemRow`, `StatusChip` |
| Hooks | `use` + PascalCase em inglês | `useBudgets`, `useWorkshop` |
| Colunas de banco | `snake_case` em inglês | `unit_price`, `created_at` |
| Comentários no código | **Inglês** | `// Recalculate total when items change` |
| Mensagens de commit | **Inglês**, Conventional Commits | `feat(budgets): add status transition` |
| Branches | **Inglês**, kebab-case | `feat/budget-form`, `fix/pdf-logo-base64` |
| Strings de UI / PDF / erros visíveis ao usuário | **pt-BR**, centralizadas em `src/i18n/pt-BR.ts` | `t('budget.status.draft')` → `'Rascunho'` |

**Justificativa:** mantém o código portável, googleável e reutilizável (LLMs, libs, contribuidores futuros falam inglês); a separação UI ↔ código deixa pronto para adicionar outros idiomas no futuro sem grep-and-replace.

**Estrutura do i18n (mesmo com 1 só idioma):**
```typescript
// src/i18n/pt-BR.ts
export const ptBR = {
  common: { save: 'Salvar', cancel: 'Cancelar', delete: 'Excluir', ... },
  budget: {
    title: 'Orçamento',
    status: { draft: 'Rascunho', sent: 'Enviado', approved: 'Aprovado', ... },
    fields: { quantity: 'Quantidade', description: 'Descrição', unitPrice: 'Preço unitário', ... },
  },
  client: { ... },
  vehicle: { ... },
  pdf: { footerText: 'Este é um orçamento das mercadorias designadas...', warranty: 'Garantia dos serviços:', ... },
  errors: { required: 'Campo obrigatório', invalidEmail: 'E-mail inválido', ... },
} as const;

// src/i18n/index.ts
export const t = (path: string) => /* lookup tipado em ptBR */;
```

**Proibido:** literais em pt-BR fora de `src/i18n/`. Lint pode pegar isso depois com regra custom; por ora, é convenção e revisão.

---

## 4. Arquitetura

### 4.1 Camadas

```
┌─────────────────────────────────────────────┐
│  UI (app/ - Expo Router screens)            │   ← Tela, navegação, forms
├─────────────────────────────────────────────┤
│  Hooks / Stores (Zustand + custom hooks)    │   ← Estado de UI, sessão
├─────────────────────────────────────────────┤
│  Services (regras de negócio)               │   ← Cálculos, validações, orquestração
├─────────────────────────────────────────────┤
│  Repositories (interface + impl)            │   ← Abstração de persistência ← EXTENSIBILIDADE
├─────────────────────────────────────────────┤
│  Data Source (Drizzle + SQLite)             │   ← Implementação local atual
└─────────────────────────────────────────────┘
```

**Regra de ouro:** *UI nunca importa diretamente do data source.* Sempre passa por Services → Repositories.

### 4.2 Estrutura de Pastas

```
autopro/
├── app/                          # Expo Router (file-based routes)
│   ├── _layout.tsx               # Root layout: Paper Provider, navigation, DB bootstrap, backup scheduler
│   ├── index.tsx                 # Splash/router: redirects to onboarding or dashboard
│   ├── onboarding/
│   │   └── workshop.tsx          # First run: workshop registration + backup key generation
│   ├── (tabs)/                   # Main tabs group
│   │   ├── _layout.tsx           # Bottom tabs
│   │   ├── dashboard.tsx         # Financial dashboard
│   │   ├── budgets.tsx           # Budget list
│   │   ├── clients.tsx           # Client list
│   │   └── settings.tsx          # Workshop settings + backup management
│   ├── budgets/
│   │   ├── new.tsx               # Create budget
│   │   └── [id].tsx              # Budget detail / edit
│   ├── clients/
│   │   ├── new.tsx               # New client
│   │   └── [id].tsx              # Client detail (vehicles list + budget history)
│   ├── vehicles/
│   │   ├── new.tsx               # New vehicle (with clientId via query param)
│   │   └── [id].tsx              # Vehicle detail / edit
│   └── backup/
│       ├── recovery-key.tsx      # View / re-export recovery key
│       └── restore.tsx           # Restore from backup file
│
├── src/
│   ├── domain/                   # Pure entities + types (framework-agnostic)
│   │   ├── workshop.ts
│   │   ├── client.ts
│   │   ├── vehicle.ts
│   │   ├── budget.ts
│   │   ├── budget-item.ts
│   │   └── budget-status.ts
│   │
│   ├── db/                       # Drizzle: schema, connection, migrations
│   │   ├── schema.ts             # SQLite tables
│   │   ├── client.ts             # DB singleton
│   │   ├── migrations/           # SQL generated by drizzle-kit
│   │   └── seed.ts               # (Optional) initial dev data
│   │
│   ├── repositories/             # Repository Pattern - INTERFACE + IMPL
│   │   ├── workshop.repository.ts          # WorkshopRepository interface
│   │   ├── workshop.repository.sqlite.ts   # SQLite impl
│   │   ├── client.repository.ts
│   │   ├── client.repository.sqlite.ts
│   │   ├── vehicle.repository.ts
│   │   ├── vehicle.repository.sqlite.ts
│   │   ├── budget.repository.ts
│   │   ├── budget.repository.sqlite.ts
│   │   └── index.ts              # DI: exports current implementation
│   │
│   ├── services/                 # Business logic
│   │   ├── budget.service.ts     # Calculates totals, validates, transitions status
│   │   ├── pdf.service.ts        # Generates PDF (HTML → expo-print)
│   │   ├── share.service.ts      # Shares PDF (WhatsApp / share sheet)
│   │   ├── dashboard.service.ts  # Aggregates financial metrics
│   │   ├── workshop.service.ts   # Bootstrap, registration validation
│   │   └── backup.service.ts     # Daily encrypted backup, restore, export (see Section 13)
│   │
│   ├── stores/                   # Zustand
│   │   ├── workshop.store.ts     # Workshop session (singleton, in-memory cache)
│   │   └── ui.store.ts           # Global loading, toasts, etc.
│   │
│   ├── ui/                       # Reusable components
│   │   ├── components/
│   │   │   ├── ScreenContainer.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── CurrencyInput.tsx
│   │   │   ├── PlateInput.tsx
│   │   │   ├── PhoneInput.tsx
│   │   │   ├── BudgetItemRow.tsx
│   │   │   ├── StatusChip.tsx
│   │   │   └── ...
│   │   ├── theme.ts              # Palette, typography, dark/light
│   │   └── format.ts             # Money / date / phone formatters (pt-BR locale)
│   │
│   ├── pdf/
│   │   └── budget-template.ts    # (budget, workshop) => HTML string
│   │
│   ├── backup/                   # Backup & restore module (see Section 13)
│   │   ├── backup.ts             # Serialize DB → JSON envelope
│   │   ├── restore.ts            # Deserialize JSON → DB (with version migration)
│   │   ├── scheduler.ts          # Registers expo-task-manager task + checks on app open
│   │   └── types.ts              # BackupEnvelope, BackupMeta types
│   │
│   ├── crypto/                   # Encryption primitives
│   │   ├── cipher.ts             # AES-256-GCM encrypt/decrypt (wraps @noble/ciphers)
│   │   ├── key-manager.ts        # Generate, store (SecureStore), export, import keys
│   │   └── encoding.ts           # base64 / hex / recovery-key formatting helpers
│   │
│   ├── i18n/                     # User-facing strings (pt-BR only at MVP)
│   │   ├── pt-BR.ts              # All UI / PDF / error strings
│   │   └── index.ts              # `t(key)` helper, type-safe
│   │
│   ├── lib/
│   │   ├── id.ts                 # UUID v4 (crypto.randomUUID polyfill if needed)
│   │   ├── validators/           # Zod schemas
│   │   │   ├── workshop.schema.ts
│   │   │   ├── client.schema.ts
│   │   │   ├── vehicle.schema.ts
│   │   │   └── budget.schema.ts
│   │   └── errors.ts
│   │
│   └── config/
│       └── constants.ts          # DEFAULT_WARRANTY = '3 MESES', BACKUP_RETENTION_DAYS = 7, etc.
│
├── assets/                       # Ícones, splash, fontes
├── drizzle.config.ts
├── app.json                      # Config do Expo
├── eas.json                      # Config do EAS Build
├── package.json
├── tsconfig.json
└── README.md
```

---

## 5. Modelo de Dados

### 5.1 Entidades (Domain)

```typescript
// src/domain/workshop.ts
export interface Workshop {
  id: string;                      // always 'singleton' in MVP, but UUID-ready for future
  name: string;                    // required
  email: string;                   // required, validated
  phone: string;                   // required
  address?: string;
  cnpj?: string;                   // optional in MVP
  logoUri?: string;                // local path in FileSystem.documentDirectory
  defaultWarranty: string;         // e.g. "3 MESES" (editable)
  defaultSeller?: string;          // mechanic name shown in "Vendedor" field on PDF
  createdAt: string;               // ISO
  updatedAt: string;
}

// src/domain/client.ts
export interface Client {
  id: string;
  name: string;                    // required
  phone: string;                   // required (used to build WhatsApp link)
  email?: string;
  document?: string;               // optional CPF/CNPJ
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// src/domain/vehicle.ts
export interface Vehicle {
  id: string;
  clientId: string;                // FK
  model: string;                   // e.g. "Honda Civic 2018" (free text, like in the spreadsheet)
  plate: string;                   // e.g. "ABC1D23" (Mercosul or legacy)
  year?: number;
  color?: string;
  km?: number;                     // current mileage (useful for history)
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// src/domain/budget-status.ts
export type BudgetStatus =
  | 'DRAFT'        // not yet sent
  | 'SENT'         // sent to client
  | 'APPROVED'     // client approved
  | 'REJECTED'     // client rejected
  | 'COMPLETED'    // service executed / paid
  | 'CANCELLED';

// src/domain/budget-item.ts
export interface BudgetItem {
  id: string;
  budgetId: string;
  position: number;                // order within the budget
  quantity: number;                // can be fractional (e.g. 0.5L of oil)
  description: string;
  unitPrice: number;               // in cents (integer) to avoid float issues
  lineTotal: number;               // derived, but persisted for historical accuracy
}

// src/domain/budget.ts
export interface Budget {
  id: string;
  number: number;                  // human-friendly sequential (1, 2, 3...)
  clientId: string;
  vehicleId: string;
  status: BudgetStatus;
  seller?: string;                 // snapshot of seller name at creation time
  paymentTerms?: string;           // "Condições de pagamento"
  warranty: string;                // snapshot of default at creation time
  observations?: string;
  budgetDate: string;              // ISO (date of the budget — may differ from createdAt)
  total: number;                   // in cents, derived but persisted
  items: BudgetItem[];             // hydrated by repository (not persisted in this table)
  createdAt: string;
  updatedAt: string;
}
```

### 5.2 Decisão crítica: dinheiro em centavos
Todos os valores monetários são `integer` em **centavos** no banco e no domínio. Formatadores convertem para `R$ 750,00` na UI. Evita bugs de ponto flutuante (clássico: `0.1 + 0.2 !== 0.3`).

### 5.3 Schema SQLite (Drizzle)

```typescript
// src/db/schema.ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const workshops = sqliteTable('workshops', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  address: text('address'),
  cnpj: text('cnpj'),
  logoUri: text('logo_uri'),
  defaultWarranty: text('default_warranty').notNull().default('3 MESES'),
  defaultSeller: text('default_seller'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  document: text('document'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const vehicles = sqliteTable('vehicles', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  model: text('model').notNull(),
  plate: text('plate').notNull(),
  year: integer('year'),
  color: text('color'),
  km: integer('km'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const budgets = sqliteTable('budgets', {
  id: text('id').primaryKey(),
  number: integer('number').notNull().unique(),
  clientId: text('client_id').notNull().references(() => clients.id),
  vehicleId: text('vehicle_id').notNull().references(() => vehicles.id),
  status: text('status').notNull().default('DRAFT'),
  seller: text('seller'),
  paymentTerms: text('payment_terms'),
  warranty: text('warranty').notNull(),
  observations: text('observations'),
  budgetDate: text('budget_date').notNull(),
  total: integer('total').notNull().default(0),    // cents
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const budgetItems = sqliteTable('budget_items', {
  id: text('id').primaryKey(),
  budgetId: text('budget_id').notNull().references(() => budgets.id, { onDelete: 'cascade' }),
  position: integer('position').notNull(),
  quantity: real('quantity').notNull(),
  description: text('description').notNull(),
  unitPrice: integer('unit_price').notNull(),       // cents
  lineTotal: integer('line_total').notNull(),       // cents
});
```

### 5.4 Relacionamentos
```
Workshop (1, singleton)
   │
   └─── (não tem FK; é configuração global)

Client (1) ──< (N) Vehicle
   │                  │
   └──< (N) Budget ───┘
              │
              └──< (N) BudgetItem
```
- Excluir cliente: bloqueado se houver orçamento; cascateia veículos sem orçamento.
- Excluir veículo: bloqueado se houver orçamento.
- Excluir orçamento: cascateia itens.

### 5.5 Numeração de Orçamentos
Sequencial global (`#1`, `#2`, ...), obtido com `SELECT COALESCE(MAX(number), 0) + 1 FROM budgets` dentro de transação no momento da criação. No PDF aparece como `Orçamento Nº 0001` (zero-padded para visual).

---

## 6. Repository Pattern (Ponto-Chave de Extensibilidade)

Toda persistência passa por uma **interface** + uma **implementação SQLite**. No futuro, basta criar `budget.repository.api.ts` que fala com um backend HTTP, e trocar no `index.ts`.

```typescript
// src/repositories/budget.repository.ts
export interface BudgetRepository {
  list(filters?: BudgetFilters): Promise<Budget[]>;
  findById(id: string): Promise<Budget | null>;
  create(input: CreateBudgetInput): Promise<Budget>;
  update(id: string, input: UpdateBudgetInput): Promise<Budget>;
  delete(id: string): Promise<void>;
  updateStatus(id: string, status: BudgetStatus): Promise<Budget>;
  // Aggregations for dashboard
  sumByStatus(from: Date, to: Date): Promise<Record<BudgetStatus, { count: number; total: number }>>;
  monthlyRevenue(months: number): Promise<Array<{ month: string; total: number }>>;
}

export interface BudgetFilters {
  status?: BudgetStatus | BudgetStatus[];
  clientId?: string;
  vehicleId?: string;
  from?: Date;
  to?: Date;
  search?: string;       // search by client name, plate, budget number
}
```

```typescript
// src/repositories/index.ts
import { SqliteBudgetRepository } from './budget.repository.sqlite';
// import { ApiBudgetRepository } from './budget.repository.api';  // futuro

export const budgetRepository: BudgetRepository = new SqliteBudgetRepository();
// Quando houver backend, trocar a linha acima por:
// export const budgetRepository: BudgetRepository = new ApiBudgetRepository();
```

Mesmo padrão para `ClientRepository`, `VehicleRepository`, `WorkshopRepository`.

---

## 7. Telas e Fluxos

### 7.1 Mapa de Navegação
```
[Splash / Bootstrap] (app/index.tsx)
   │
   ├─ Se workshop não cadastrada → [Onboarding: Cadastro da Oficina]
   │                                       │
   │                                       └─ Salva e → Dashboard
   │
   └─ Se cadastrada → [Tabs]
         ├─ Dashboard
         ├─ Orçamentos
         │     ├─ + Novo → [Form de Orçamento] → Salva → Detalhe
         │     └─ tap em item → [Detalhe / Editar Orçamento]
         │                            ├─ Editar
         │                            ├─ Mudar status
         │                            ├─ Gerar PDF
         │                            └─ Enviar via WhatsApp
         ├─ Clientes
         │     ├─ + Novo → [Form de Cliente] → Salva → Detalhe
         │     └─ Detalhe → lista veículos + histórico de orçamentos do cliente
         │                  └─ + Novo Veículo → [Form de Veículo]
         └─ Configurações
               └─ Editar dados da oficina, logo, garantia padrão, vendedor padrão
```

### 7.2 Tela 1 — Onboarding / Cadastro da Oficina
**Quando:** primeiro acesso (verifica se existe registro em `workshops`).
**Não pode pular.**

**Step 1 — Dados da oficina:**
- Logo (opcional, image-picker, recorta quadrado)
- Nome da oficina *
- E-mail *
- Telefone *
- Endereço (opcional)
- CNPJ (opcional, com máscara)
- Vendedor padrão (opcional, default = nome do mecânico)
- Garantia padrão (default "3 MESES", editável)

Validação: `zod` schema com `email().min().max()` e mensagens em pt-BR.

**Step 2 — Chave de recuperação (obrigatório):**
- Tela explicativa: "Seus dados são salvos no celular e protegidos com criptografia. Caso troque de celular, você vai precisar dessa chave para restaurar."
- Mostra a `recovery-key` gerada (32 caracteres, base32, agrupada em blocos de 4: `XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`).
- Botões: **Copiar**, **Compartilhar** (share sheet → e-mail, Drive, anotações), **Já guardei**.
- Checkbox de confirmação obrigatório: "Guardei a chave em um local seguro fora deste celular".
- Botão "Concluir" só habilita após o checkbox.

Ao salvar: insere em `workshops` com `id = 'singleton'`, gera chave aleatória 256-bit via `expo-crypto.getRandomBytesAsync(32)`, persiste em `expo-secure-store`, registra o background task de backup, redireciona para Dashboard.

### 7.3 Tela 2 — Dashboard
**Cards no topo (grid 2x2):**
1. **Faturamento do mês** (soma dos orçamentos `COMPLETED` no mês atual).
2. **Orçamentos pendentes** (count `SENT` + `DRAFT`).
3. **Aprovados aguardando execução** (count `APPROVED`).
4. **Ticket médio do mês** (faturamento ÷ orçamentos completados).

**Gráficos:**
- Barras: faturamento últimos 6 meses.
- Donut: distribuição por status no mês atual.

**Lista compacta:**
- Últimos 5 orçamentos (com chip de status colorido).
- Tap → vai pro detalhe.

**FAB (botão flutuante):** + Novo Orçamento.

### 7.4 Tela 3 — Lista de Orçamentos
- Busca no topo (nome do cliente, placa, número do orçamento).
- Filtros por chips: Todos / Rascunho / Enviado / Aprovado / Concluído / Recusado.
- Ordenação: mais recentes primeiro.
- Cada item mostra: `Nº 0042 · Cliente · Placa · R$ 820,00 · chip de status · data`.
- Pull-to-refresh.
- FAB: + Novo Orçamento.

### 7.5 Tela 4 — Novo / Editar Orçamento (a tela mais importante)

**Seção 1 — Cliente e Veículo**
- Seletor de Cliente: bottomsheet com busca; opção "+ Novo cliente" inline.
- Seletor de Veículo: filtra veículos do cliente; "+ Novo veículo" inline.

**Seção 2 — Operação**
- Vendedor (pré-preenchido com `defaultSeller`)
- Condições de pagamento (texto livre, sugestões: PIX, À vista, 2x, 3x)
- Data do orçamento (default hoje, editável via date-picker)

**Seção 3 — Itens** (a UX crítica)
Lista vertical de cards. Cada card:
- Quantidade (numeric, default 1)
- Descrição (text, multiline)
- Preço unitário (`CurrencyInput` com máscara R$)
- Total da linha (read-only, calculado em tempo real)
- Botão "remover"

Botão grande **"+ Adicionar item"** no fim da lista.

**Total geral** sticky no rodapé enquanto rola.

**Seção 4 — Rodapé**
- Garantia (pré-preenchido com `defaultWarranty`, editável)
- Observações (multiline)

**Botões no rodapé fixo:**
- **Salvar como rascunho** (status `DRAFT`)
- **Salvar e gerar PDF** (status `SENT`, gera PDF e abre share sheet)

### 7.6 Tela 5 — Detalhe do Orçamento
- View read-only com layout similar ao PDF.
- Ações no topo:
  - **Editar** (volta pra Tela 4 com dados preenchidos)
  - **Status** (dropdown p/ mudar status manualmente)
  - **Gerar PDF**
  - **Compartilhar via WhatsApp** (abre WhatsApp com mensagem + PDF anexo)
  - **Duplicar** (cria um novo orçamento com mesmo conteúdo)
  - **Excluir** (com confirmação)

### 7.7 Tela 6 — Clientes
- Lista com busca.
- Cada item: nome, telefone, número de veículos, total faturado histórico.
- FAB: + Novo cliente.

### 7.8 Tela 7 — Detalhe do Cliente
- Dados do cliente (editáveis).
- Sub-lista: veículos do cliente (tap → editar; + adicionar).
- Sub-lista: histórico de orçamentos do cliente.

### 7.9 Tela 8 — Novo / Editar Cliente
Form simples: nome*, telefone*, email, CPF/CNPJ, observações.

### 7.10 Tela 9 — Novo / Editar Veículo
Form: cliente (pré-selecionado se vier de um cliente), modelo*, placa* (máscara Mercosul/antiga), ano, cor, km, observações.

### 7.11 Tela 10 — Configurações
Organizada em grupos:

**Oficina**
- Editar dados da oficina (mesmos campos do onboarding).
- Editar logo, garantia padrão, vendedor padrão.

**Backup & Restauração**
- Mostra: data do último backup automático, tamanho, total de itens.
- Botão **Fazer backup agora** (força execução manual).
- Botão **Exportar backup** (compartilha o arquivo `.enc` via share sheet → Drive/email).
- Botão **Restaurar de arquivo...** (file-picker → tela de restore).
- Botão **Ver chave de recuperação** (vai para `app/backup/recovery-key.tsx`; protegido por confirmação).
- Toggle: **Backup automático ativo** (default: ligado).

**Sobre**
- Versão do app.
- Link para política de privacidade (placeholder no MVP).

---

## 8. Regras de Negócio

### 8.1 Cálculos
- `lineTotal = round(quantity * unitPrice)` (centavos, arredonda)
- `budget.total = sum(items.lineTotal)`
- Recalcular sempre que itens mudarem.
- Persistir `total` e `lineTotal` denormalizados para evitar SUM em cada query do dashboard.

### 8.2 Validações
| Entidade | Regra |
|---|---|
| Workshop | `name`, `email`, `phone` obrigatórios; e-mail formato válido |
| Client | `name`, `phone` obrigatórios |
| Vehicle | `model`, `plate`, `clientId` obrigatórios; placa aceita formatos `ABC-1234` e Mercosul `ABC1D23` (uppercase ao salvar) |
| Budget | precisa de pelo menos 1 item com `quantity > 0` e `description` não-vazia para sair de `DRAFT` |
| BudgetItem | `quantity > 0`, `description.trim().length > 0`, `unitPrice >= 0` |

### 8.3 Transições de Status (state machine simples)
```
DRAFT → SENT → APPROVED → COMPLETED
              ↘ REJECTED
DRAFT, SENT, APPROVED → CANCELLED
```
Não bloquear transições no MVP — apenas registrar no log/timestamp `updatedAt`. Pode evoluir depois.

### 8.4 Definição de "Faturamento"
- Faturamento = soma de `total` de orçamentos com status `COMPLETED` no período.
- Configurável no futuro (pode considerar `APPROVED` para previsão).

### 8.5 Soft delete?
**Não no MVP** — delete físico com cascata. Documentar como ponto de evolução (importante para backend depois, para suporte a sync).

---

## 9. Geração de PDF

### 9.1 Estratégia
`expo-print` recebe HTML e gera PDF nativo. Template em string com CSS embutido.

### 9.2 Template HTML — estrutura

```
┌────────────────────────────────────────────────┐
│  [LOGO]   NOME DA OFICINA                      │
│           CNPJ · Endereço · Telefone · E-mail  │
├────────────────────────────────────────────────┤
│  ORÇAMENTO Nº 0042            Data: 20/05/2026 │
├────────────────────────────────────────────────┤
│  Dados do Cliente                              │
│  Nome:        João Silva                       │
│  Contato:     (85) 9 9999-9999                 │
│  Veículo:     Honda Civic 2018                 │
│  Placa:       ABC1D23                          │
├────────────────────────────────────────────────┤
│  Vendedor: Carlos        Pagamento: PIX        │
├────────────────────────────────────────────────┤
│  QTD  DESCRIÇÃO              UNIT.    TOTAL    │
│  ───────────────────────────────────────────   │
│   1   Correia honda original 750,00   750,00   │
│   2   Filtro de óleo          35,00    70,00   │
│                                                │
│                              TOTAL    820,00   │
├────────────────────────────────────────────────┤
│  Este é um orçamento das mercadorias designadas│
│  para realização do serviço.                   │
│                                                │
│  Observações: [texto livre]                    │
│  Garantia dos serviços: 3 MESES                │
└────────────────────────────────────────────────┘
```

### 9.3 Implementação

```typescript
// src/pdf/budget-template.ts
export function renderBudgetHtml(budget: Budget, workshop: Workshop, client: Client, vehicle: Vehicle): string {
  // retorna string HTML completa com <html>, <head><style>...</style></head><body>...</body>
}

// src/services/pdf.service.ts
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';

export async function generateBudgetPdf(budgetId: string): Promise<string> {
  const data = await budgetService.getFullBudget(budgetId);   // hidrata client+vehicle+workshop
  const html = renderBudgetHtml(data.budget, data.workshop, data.client, data.vehicle);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  // Rename to friendly filename
  const filename = `Orcamento-${pad4(data.budget.number)}-${slug(data.client.name)}.pdf`;
  const target = `${FileSystem.documentDirectory}budgets/${filename}`;
  await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}budgets/`, { intermediates: true });
  await FileSystem.moveAsync({ from: uri, to: target });
  return target;
}
```

### 9.4 Pontos de atenção no CSS
- Usar `@page { size: A4; margin: 16mm; }` para impressão consistente.
- Fonte: `system-ui, -apple-system, Roboto, sans-serif` (não embutir fonte custom no MVP).
- Logo embutido em **base64** dentro do HTML (lê o arquivo local, converte com `FileSystem.readAsStringAsync({ encoding: Base64 })`). Caso contrário, o PDF não enxerga o `file://...`.
- Valores formatados com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.

---

## 10. Compartilhamento via WhatsApp

### 10.1 Estratégia híbrida (do mais robusto ao mais específico)

**Opção A — Share sheet nativo (recomendada, sempre funciona):**
```typescript
import * as Sharing from 'expo-sharing';
await Sharing.shareAsync(pdfUri, {
  mimeType: 'application/pdf',
  dialogTitle: 'Enviar orçamento',
  UTI: 'com.adobe.pdf',
});
```
O usuário escolhe WhatsApp na bandeja de compartilhamento. **Funciona sem WhatsApp instalado** (cai pra outro app).

**Opção B — Deep-link direto pra conversa (atalho, opcional):**
```typescript
import { Linking } from 'react-native';
// Opens a chat with a pre-filled message (does NOT attach files — limitation of the official scheme):
const text = encodeURIComponent(`Olá ${cliente}, segue o orçamento Nº ${num}.`);
await Linking.openURL(`whatsapp://send?phone=55${digits(phone)}&text=${text}`);
```
Limitação importante: o esquema `whatsapp://send` **não anexa arquivos**. O fluxo prático é:
1. Botão "Enviar via WhatsApp" → abre share sheet (Opção A) com o PDF.
2. Botão secundário "Abrir conversa" → usa Opção B só pra abrir o chat.

### 10.2 Mensagem sugerida (configurável no futuro)
```
Olá {cliente},

Segue o orçamento Nº {número} para seu veículo {modelo} ({placa}).

Total: R$ {valor}
Garantia: {garantia}
Pagamento: {condições}

Qualquer dúvida, estou à disposição!
{nome da oficina}
```

---

## 11. Dashboard Financeiro — Métricas Detalhadas

| Métrica | Definição |
|---|---|
| Faturamento do mês | `SUM(total) WHERE status='COMPLETED' AND budgetDate IN current month` |
| Faturamento do mês anterior | mesma fórmula, mês anterior. Mostrar variação % |
| Ticket médio | `faturamento / count(COMPLETED no mês)` |
| Pendentes | `count WHERE status IN ('DRAFT', 'SENT')` |
| Aprovados | `count WHERE status='APPROVED'` |
| Concluídos no mês | `count WHERE status='COMPLETED' AND budgetDate IN current month` |
| Taxa de conversão | `count(APPROVED+COMPLETED) / count(SENT+APPROVED+COMPLETED+REJECTED)` |
| Faturamento últimos 6 meses (gráfico) | array `[{ month, total }]` |
| Top 5 clientes (mês) | `GROUP BY clientId, SUM(total) ORDER BY DESC LIMIT 5` |
| Última atualização | `MAX(updatedAt)` |

Todas as agregações vivem em `dashboard.service.ts` e usam métodos especializados do `BudgetRepository` para serem eficientes (queries SQL, não JS em memória).

---

## 12. Configurações & Constantes

```typescript
// src/config/constants.ts
export const DEFAULTS = {
  warranty: '3 MESES',
  budgetFooterText: 'Este é um orçamento das mercadorias designadas para realização do serviço.',
  whatsappMessageTemplate: (vars) => `Olá ${vars.clientName}, segue o orçamento Nº ${vars.number}...`,
};

export const STATUS_LABELS: Record<BudgetStatus, string> = {
  DRAFT: 'Rascunho',
  SENT: 'Enviado',
  APPROVED: 'Aprovado',
  REJECTED: 'Recusado',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
};

export const STATUS_COLORS: Record<BudgetStatus, string> = {
  DRAFT: '#9E9E9E',
  SENT: '#2196F3',
  APPROVED: '#4CAF50',
  REJECTED: '#F44336',
  COMPLETED: '#1B5E20',
  CANCELLED: '#616161',
};
```

---

## 13. Backup & Criptografia

### 13.1 Objetivos
1. **Não perder dados** se o celular quebrar/for trocado/o app for desinstalado.
2. **Automático**: o mecânico não precisa lembrar de fazer backup.
3. **Criptografado**: dados de cliente (telefone, CPF/CNPJ, placa) e financeiros não ficam em texto aberto fora do sandbox do app.
4. **Portável**: pode restaurar em outro celular.
5. **Zero custo**: sem backend, sem hospedagem.

### 13.2 Modelo de Ameaças (o que protege contra o quê)

| Ameaça | Proteção |
|---|---|
| Celular quebra/perde | Arquivo de backup local (e cópia que o usuário exporta para Drive/email) |
| Outro app no celular tenta ler dados | Sandbox do Android (DB e arquivos em `documentDirectory` são privados ao app) |
| Backup vaza (Drive comprometido, USB, email interceptado) | Arquivo `.enc` cifrado com AES-256-GCM; chave nunca sai do `expo-secure-store` exceto via "chave de recuperação" exibida explicitamente |
| Celular roubado com tela bloqueada | Android FBE (file-based encryption) + secure-store hardware-backed |
| Celular roubado desbloqueado | **Fora do escopo MVP** (não temos auth) — limitação aceita |

**Fora do escopo MVP:** criptografar a base SQLite em repouso. O SQLite fica no sandbox privado do app. Para subir esse nível, no futuro migrar para `op-sqlite` ou similar (com SQLCipher) — requer Dev Client (não roda mais no Expo Go).

### 13.3 Algoritmo & Bibliotecas

| Função | Escolha | Justificativa |
|---|---|---|
| Cifra simétrica | **AES-256-GCM** (authenticated encryption) | Padrão da indústria; GCM detecta adulteração |
| Implementação | **`@noble/ciphers/aes`** (`gcm()`) | JS puro, auditado, sem módulo nativo, compatível com Expo Go |
| Geração de chave/IV | `expo-crypto.getRandomBytesAsync(n)` | CSPRNG nativo do Android |
| Storage da chave | **`expo-secure-store`** | Backed pelo Android Keystore (hardware-backed em devices modernos) |
| Hash (integridade) | **SHA-256** via `@noble/hashes/sha2` | Para checksum opcional do payload antes de cifrar |
| Encoding | base64 (transporte) + base32 sem caracteres ambíguos (chave de recuperação humana) | Recovery key sem `0/O/1/I/L` |

### 13.4 Formato do Arquivo de Backup (`.enc`)

Header binário fixo + payload cifrado:

```
Offset  Tamanho  Campo
------  -------  ---------------------------------------------
 0      4 bytes  Magic: 0x4F46434B  (ASCII "OFCK" — OFiCina bacKup)
 4      1 byte   File format version (currently 1)
 5      12 bytes IV / nonce (AES-GCM)
 17     N bytes  Ciphertext + 16-byte GCM auth tag
```

> **Sem salt no header**: a chave não é derivada de senha; é random direto do secure-store. O usuário precisa **da chave de recuperação** para descifrar em outro device.

**Plaintext (antes de cifrar):** JSON UTF-8 com a estrutura:

```typescript
// src/backup/types.ts
export interface BackupEnvelope {
  version: 1;                          // Schema version (independent of file format version)
  exportedAt: string;                  // ISO timestamp
  appVersion: string;                  // From app.json
  workshop: Workshop;
  clients: Client[];
  vehicles: Vehicle[];
  budgets: Budget[];                   // with nested items
  meta: {
    counts: { clients: number; vehicles: number; budgets: number; items: number };
    checksum: string;                  // SHA-256 of canonical JSON (pre-encryption)
  };
}
```

Opcional: comprimir com gzip antes de cifrar (reduz 60-80%). MVP pode pular — backups raramente passam de centenas de KB.

### 13.5 Gestão da Chave de Criptografia

```typescript
// src/crypto/key-manager.ts

const SECURE_STORE_KEY = 'backup_master_key_v1';

export async function getOrCreateMasterKey(): Promise<Uint8Array> {
  const existing = await SecureStore.getItemAsync(SECURE_STORE_KEY);
  if (existing) return base64.decode(existing);
  const key = await Crypto.getRandomBytesAsync(32);            // 256 bits
  await SecureStore.setItemAsync(SECURE_STORE_KEY, base64.encode(key));
  return key;
}

export async function exportRecoveryKey(): Promise<string> {
  const key = await getOrCreateMasterKey();
  // base32 without ambiguous chars, grouped for human readability
  return formatRecoveryKey(base32Encode(key));
  // ex: "K4N7-Q9MR-XT2P-WJ8A-Y3FH-VG5B-CD6S-EZ7U"
}

export async function importRecoveryKey(humanInput: string): Promise<void> {
  const key = base32Decode(stripFormatting(humanInput));
  if (key.length !== 32) throw new InvalidRecoveryKeyError();
  await SecureStore.setItemAsync(SECURE_STORE_KEY, base64.encode(key));
}
```

### 13.6 Agendamento do Backup Diário

**Estratégia híbrida (Android não garante horário exato):**
1. Registrar `expo-background-fetch` com `minimumInterval: 24 * 60 * 60` (24h, requisição mínima — Android pode adiar).
2. **No app open**: ler `lastBackupAt` do AsyncStorage; se `> 24h`, executar imediatamente em foreground (fire-and-forget).
3. No background task: verificar mesma condição antes de executar (evita backup duplicado se o app já fez ao abrir).

```typescript
// src/backup/scheduler.ts
const TASK_NAME = 'daily-backup';

TaskManager.defineTask(TASK_NAME, async () => {
  try {
    const last = await getLastBackupTimestamp();
    if (Date.now() - last < 23 * 60 * 60 * 1000) {     // safety margin
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }
    await backupService.runBackup({ trigger: 'scheduled' });
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (e) {
    console.warn('Backup task failed', e);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerBackupSchedule() {
  await BackgroundFetch.registerTaskAsync(TASK_NAME, {
    minimumInterval: 24 * 60 * 60,
    stopOnTerminate: false,
    startOnBoot: true,
  });
}

export async function checkAndRunOnAppOpen() {
  const last = await getLastBackupTimestamp();
  if (Date.now() - last > 24 * 60 * 60 * 1000) {
    backupService.runBackup({ trigger: 'app-open' }).catch(console.warn);
  }
}
```

`registerBackupSchedule()` é chamado uma vez ao final do onboarding. `checkAndRunOnAppOpen()` é chamado no `_layout.tsx` raiz após bootstrap do DB.

> **Importante (Android):** background fetch respeita Doze/App Standby. Não dá pra prometer 03:00 da manhã. O contrato real é "aproximadamente 1× ao dia, com fallback no próximo app open".

### 13.7 Localização & Retenção

- Diretório: `${FileSystem.documentDirectory}backups/`
- Nome: `backup-YYYY-MM-DD-HHmmss.enc`
- **Retenção:** manter os últimos **7 arquivos**; remover os mais antigos no fim de cada backup bem-sucedido (`BACKUP_RETENTION_COUNT = 7`).
- Tamanho típico esperado: < 500KB (algumas centenas de orçamentos com itens). Não cresce indefinidamente.

### 13.8 API do `backup.service.ts`

```typescript
// src/services/backup.service.ts

export interface BackupResult {
  filePath: string;
  sizeBytes: number;
  itemCount: number;
  createdAt: string;
}

export interface BackupTrigger {
  trigger: 'scheduled' | 'app-open' | 'manual';
}

export const backupService = {
  // Generates a fresh backup file and prunes old ones
  async runBackup(opts: BackupTrigger): Promise<BackupResult> { ... },

  // Returns metadata of all backups currently on disk
  async listBackups(): Promise<BackupResult[]> { ... },

  // Shares the latest backup file via OS share sheet
  async exportLatest(): Promise<void> { ... },

  // Imports + decrypts + replaces current DB (DESTRUCTIVE — see 13.10)
  async restoreFromFile(uri: string): Promise<{ counts: BackupEnvelope['meta']['counts'] }> { ... },

  async getLastBackupTimestamp(): Promise<number> { ... },
};
```

### 13.9 Fluxo de Backup (execução)

1. Coletar dados via repositories: `workshopRepo.get()`, `clientRepo.list()`, `vehicleRepo.list()`, `budgetRepo.listAllWithItems()`.
2. Montar `BackupEnvelope` (com `checksum` SHA-256 do JSON canônico).
3. Serializar JSON → bytes UTF-8.
4. Cifrar: `aesGcm(key).encrypt(iv, plaintext)`.
5. Montar header: `magic | version | iv | ciphertext`.
6. Gravar em `${documentDirectory}backups/backup-...enc`.
7. Atualizar `lastBackupAt` (AsyncStorage).
8. Podar arquivos antigos.
9. Atualizar UI (badge no Settings).

### 13.10 Fluxo de Restore

UX da tela `app/backup/restore.tsx`:

1. **Selecionar arquivo** (`expo-document-picker` ou file URI compartilhado).
2. **Verificar formato** (magic bytes + version).
3. **Tentar descifrar**:
   - Se a chave atual em `secure-store` funciona → segue para o passo 4.
   - Se falha → exibir campo "Digite/cole sua chave de recuperação" → `importRecoveryKey(input)` → tenta de novo.
4. **Validar payload**:
   - Versão do schema suportada (`version === 1`).
   - Checksum confere.
5. **Tela de confirmação**: mostra contagem (clientes, veículos, orçamentos) que serão restaurados. Avisar: **"Isso vai substituir os dados atuais do app. Esta ação não pode ser desfeita."**
6. **Aplicar restore** em transação SQLite:
   - `DELETE FROM` todas as tabelas (em ordem reversa de FK).
   - `INSERT` em ordem de FK (workshop → clients → vehicles → budgets → budget_items).
   - Reiniciar app (sugerir via toast: "Restauração concluída. Reabra o app.").

**Importante:** restore é destrutivo. Antes de aplicar, **fazer um backup automático "pre-restore"** (mesmo fluxo da 13.9) com sufixo `pre-restore` — não conta na retenção dos 7.

### 13.11 Erros Tratados Explicitamente

| Caso | Comportamento |
|---|---|
| Background task falha | Log local; retry no próximo ciclo; banner "último backup há X dias" no Dashboard se > 3 dias |
| Sem espaço em disco | Pula o backup; sinaliza no Settings |
| Arquivo de backup corrompido (magic inválido, descifragem falha) | Erro claro: "Arquivo inválido ou chave incorreta" |
| Versão do envelope futura desconhecida | Erro: "Backup de versão mais nova que o app. Atualize o app." |
| Chave de recuperação digitada errada | Erro localizado no input, sem revelar se é "chave errada" ou "arquivo corrompido" (mesmo behavior, menos info pra atacante) |

### 13.12 Testes Mínimos (Críticos)

- `cipher.test.ts`: encrypt→decrypt roundtrip; auth tag detecta byte flipping; IV diferente por chamada.
- `key-manager.test.ts`: recovery-key export/import roundtrip; rejeita input com tamanho errado; ignora hífens/espaços.
- `backup.service.test.ts`: backup→restore restaura o estado original (snapshot do DB antes e depois).

### 13.13 Limites Conhecidos & Honestidade

- **Background no Android é best-effort**, não cron de servidor. Documente isso na tela de Settings ("Backup automático: aproximadamente 1× por dia").
- **Sem auto-upload pra nuvem**: o exporte manual via share sheet é a forma de tirar do device. Para auto-upload futuro, integrar Google Drive OAuth ou backend próprio (ver Seção 14.2).
- **Se o usuário perder a chave de recuperação + trocar de celular = dados perdidos**. Isto é uma propriedade desejável (zero-knowledge), mas precisa ser comunicada com clareza na tela de onboarding.

---

## 14. Extensibilidade Futura

Pontos do código onde features futuras se plugam **sem reescrita**:

### 13.1 Backend remoto
- **Onde:** trocar implementação em `src/repositories/index.ts`.
- **O que muda:** adicionar `ApiBudgetRepository`, `ApiClientRepository`, etc. Cada um consome HTTP/fetch.
- **Schema do backend:** as tabelas SQLite mapeiam 1:1 para Postgres no backend.
- **Estratégia de sync:** ao introduzir backend, criar `SyncService` que reconcilia local ↔ remoto por `updatedAt` e um `version` ou `etag`. Implica adicionar coluna `serverId` e `syncedAt` por entidade.

### 13.2 Autenticação / Multi-tenant
- **Onde:** `app/_layout.tsx` (bootstrap) e `src/stores/workshop.store.ts`.
- **O que muda:** introduzir `AuthProvider` que envolve a árvore; `workshop.id` deixa de ser `'singleton'` e vira o id do tenant logado; repositories recebem `workshopId` nos filtros (já preparados via interface).
- **Estratégia:** Supabase Auth, Firebase Auth ou backend próprio com JWT. Token guardado em `expo-secure-store`.

### 13.3 Multi-usuário (ex: vários mecânicos na mesma oficina)
- Adicionar tabela `users` no schema.
- Campo `seller` no `Budget` vira FK `userId`.
- Telas de admin (lista de usuários, permissões) — fora do MVP.

### 13.4 Outras features candidatas (não no MVP)
- Ordem de Serviço (OS) — entidade separada que nasce de um orçamento aprovado.
- Controle de estoque de peças.
- Agenda de serviços (calendário).
- Notificações push (lembrete de orçamento sem resposta há X dias).
- Backup automático na nuvem (Google Drive via OAuth, ou backend próprio).
- Catálogo de serviços/peças com preços (autocomplete na criação de itens).
- Suporte a iOS (mesmo código, só precisa publicar — TestFlight é pago, distribuição direta não).
- NF-e/NFS-e (alto custo regulatório, deixar p/ muito depois).

---

## 15. Setup Inicial (Comandos)

> **Importante:** os comandos abaixo pinam versões verificadas em **maio/2026**. Para pacotes Expo, `npx expo install` resolve a versão compatível automaticamente — não usar `npm i` direto para esses, pois isso pode pegar uma versão incompatível com o SDK.

```bash
# 1. Criar projeto Expo com TypeScript (template do SDK 55)
npx create-expo-app@latest autopro --template blank-typescript
cd autopro

# 2. Garantir que o SDK do Expo está no 55
npx expo install expo@~55.0.25

# 3. Navegação (Expo Router) + deps nativas associadas
npx expo install expo-router react-native-safe-area-context react-native-screens \
  expo-linking expo-constants expo-status-bar react-native-gesture-handler \
  react-native-reanimated

# 4. UI
npx expo install @expo/vector-icons
npm i react-native-paper@^5.15.2

# 5. Banco e ORM
npx expo install expo-sqlite
npm i drizzle-orm@^0.45.2
npm i -D drizzle-kit@^0.31.0

# 6. Forms / validação / estado
npm i zustand@^5.0.13 zod@^4.4.3 react-hook-form@^7.60.0 @hookform/resolvers@^5.1.1

# 7. PDF, compartilhamento, arquivos, imagem
npx expo install expo-print expo-sharing expo-file-system expo-image-picker expo-document-picker

# 8. Datas, máscaras, gráficos
npm i date-fns@^4.2.1 react-native-mask-input@^1.2.3 react-native-gifted-charts@^1.4.77
npx expo install react-native-svg expo-linear-gradient

# 9. Backup automático e criptografia
npx expo install expo-background-fetch expo-task-manager expo-secure-store expo-crypto
npm i @noble/ciphers@^2.2.0 @noble/hashes@^2.2.0

# 10. Build properties (necessário para configurar minSdkVersion no app.json)
npx expo install expo-build-properties

# 11. TypeScript estável (5.9, não 6.0 ainda)
npm i -D typescript@~5.9.3

# 12. Configurar Expo Router (entry point)
# - Trocar "main" no package.json para "expo-router/entry"
# - Criar pasta app/ com _layout.tsx e index.tsx
# - No topo de _layout.tsx, adicionar: import 'expo-crypto'; (polyfill para @noble/ciphers)

# 13. Configurar Drizzle (drizzle.config.ts) + gerar migrations iniciais
npx drizzle-kit generate
```

**Validação pós-setup:** rodar `npx expo-doctor` para confirmar que não há incompatibilidade entre versões dos pacotes nativos e o SDK 55.

### 15.1 `app.json` — pontos importantes
```jsonc
{
  "expo": {
    "name": "AutoPro",
    "slug": "autopro",
    "scheme": "autopro",
    "version": "1.0.0",
    "orientation": "portrait",
    "android": {
      "package": "com.autopro.app",
      "permissions": ["READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE"]
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-secure-store",
      [
        "expo-build-properties",
        { "android": { "minSdkVersion": 23 } }
      ]
    ],
    "experiments": { "typedRoutes": true }
  }
}
```

> Nota: `expo-background-fetch` e `expo-task-manager` não exigem plugin; rodam apenas com a instalação. O task deve ser **registrado no top-level** (fora de componentes) num arquivo carregado pelo entry point (ex: `src/backup/scheduler.ts` importado no `_layout.tsx`).

### 15.2 Build do APK (custo zero)
```bash
npm i -g eas-cli
eas login                        # conta gratuita
eas build:configure
eas build -p android --profile preview   # gera APK; profile preview = APK em vez de AAB
```
O APK fica disponível pra download no painel do Expo. Instalar manualmente no celular do amigo (ativar "fontes desconhecidas").

---

## 16. Testes (Mínimo Recomendado)

No MVP, focar em testes unitários da camada de **services** e **crypto** (regras de negócio puras, sem RN). Setup: `jest` + `ts-jest`.

Testar prioritariamente:
- `budget.service.ts` → cálculo de totais, validações.
- Funções de formatação (`format.ts`).
- Schemas Zod (entrada inválida deve falhar; entrada válida deve passar).
- **`crypto/cipher.ts`** → encrypt/decrypt roundtrip; auth tag detecta byte-flipping; IV diferente a cada chamada.
- **`crypto/key-manager.ts`** → recovery-key export/import roundtrip; rejeita input de tamanho errado; ignora hífens/espaços.
- **`backup.service.ts`** → backup → restore restaura o estado original (snapshot do DB pré/pós-operação, usando SQLite em memória).
- **i18n** → garantir que todas as chaves usadas no código existem em `pt-BR.ts` (smoke test que carrega todas as telas).

Testes de integração com SQLite real e testes de UI: ficam para depois.

---

## 17. Roadmap de Implementação Sugerido (para Claude Code)

A ordem importa — cada etapa deixa o app utilizável e habilita a próxima.

### Fase 1 — Fundação (1 commit por item)
1. Setup do projeto + Expo Router + Paper + tema.
2. Estrutura de pastas + `tsconfig` com `paths` (`@/domain`, `@/services`, etc.).
3. Módulo `src/i18n/` com `pt-BR.ts` e helper `t()` tipado.
4. Schema Drizzle + bootstrap do DB no `_layout.tsx` (cria/migra DB no primeiro start).
5. Domain types + Zod schemas + constants.
6. Repository interfaces + impls SQLite (CRUD básico de todas as entidades).
7. Módulo `src/crypto/` (cipher + key-manager) com testes unitários (encrypt/decrypt roundtrip).
8. Tela de Onboarding **Step 1** (cadastro da oficina) + redirect logic no `index.tsx`.
9. Tela de Onboarding **Step 2** (gerar + exibir chave de recuperação; persistir em SecureStore).

### Fase 2 — Cadastros
10. Tela de Clientes (lista + busca).
11. Form de cliente (novo/editar).
12. Tela de Veículos (vinculado a cliente).
13. Form de veículo.

### Fase 3 — Orçamento (núcleo)
14. Form de orçamento (Tela 4 inteira: seções 1–4, itens dinâmicos, cálculo em tempo real).
15. Lista de orçamentos com filtros.
16. Detalhe do orçamento read-only.
17. Editar orçamento (reaproveita form de criação).
18. Mudança de status.

### Fase 4 — PDF & WhatsApp
19. Template HTML do PDF.
20. `pdf.service.ts` (gerar + salvar com nome amigável).
21. `share.service.ts` (share sheet + deep-link WhatsApp).
22. Integração no detalhe do orçamento.

### Fase 5 — Dashboard
23. `dashboard.service.ts` + métodos de agregação nos repositories.
24. Tela de Dashboard com cards e gráficos.

### Fase 6 — Backup & Restauração
25. `backup/types.ts` + `backup/backup.ts` (serializa DB → envelope JSON + checksum).
26. `backup/restore.ts` (deserializa envelope → DB em transação, com pre-restore snapshot).
27. `backup.service.ts` (orquestra cifragem + grava + poda retenção).
28. `backup/scheduler.ts` (registra task + check on app open) — chamar em `_layout.tsx`.
29. Tela `app/backup/recovery-key.tsx` (ver/re-exportar chave).
30. Tela `app/backup/restore.tsx` (file-picker + confirmação + apply).
31. Seção "Backup & Restauração" na tela de Settings.

### Fase 7 — Polimento
32. Configurações (editar oficina, logo, defaults).
33. Empty states, loading states, confirmações de exclusão.
34. Banner "último backup há X dias" no Dashboard se > 3 dias.
35. Build EAS de APK e teste no dispositivo real.

---

## 18. Decisões em Aberto (a confirmar)

São pontos onde existe mais de um caminho razoável; recomendo seguir as defaults sugeridas e revisitar depois:

| Tema | Default sugerido | Alternativa |
|---|---|---|
| Tema (cores) | Light + Dark via system | Forçar só light (mais simples) |
| Numeração de orçamento | Global sequencial | Por ano (`2026-0042`) — implementar depois se pedido |
| Auto-upload de backup | Manual (share sheet → Drive/email) | Google Drive OAuth automático (fase futura) |
| Criptografia da base SQLite em repouso | Não (sandbox do Android é suficiente para o threat model atual) | SQLCipher via `op-sqlite` + Dev Client (fase futura) |
| Catálogo de itens | Não no MVP | Autocomplete na criação de itens (Fase 8) |
| Logo no PDF | Base64 inline | Otimização: cachear base64 no DB |
| Compressão de backup (gzip antes de cifrar) | Não no MVP | Adicionar se backups passarem de ~500KB |

---

## 19. Resumo Executivo (TL;DR)

- **Stack (versões fixadas em mai/2026):** Expo SDK 55 + React Native 0.83 + TypeScript 5.9 + Expo Router + React Native Paper 5.15 + expo-sqlite + Drizzle 0.45 + Zustand 5 + react-hook-form 7 + Zod 4 + @noble/ciphers 2 + expo-secure-store + expo-background-fetch. Lista completa pinada na Seção 3.1.
- **Convenção de código:** todo identificador, arquivo, comentário e commit em **inglês**; toda string de UI em **pt-BR**, centralizada em `src/i18n/pt-BR.ts`.
- **Persistência:** SQLite local, abstraída por Repository Pattern para troca futura por backend.
- **PDF:** `expo-print` renderiza HTML que replica o layout da planilha original.
- **WhatsApp:** share sheet nativo (anexa PDF) + atalho opcional para abrir conversa.
- **Backup automático:** diário (background fetch + fallback no app open), arquivo `.enc` cifrado com **AES-256-GCM**, chave aleatória de 256 bits em `expo-secure-store` (hardware-backed), exportável como **"chave de recuperação"** legível para humano (32 chars, blocos de 4). Restore guiado por tela dedicada.
- **11 telas no MVP:** Onboarding (2 steps), Dashboard, Lista de Orçamentos, Form de Orçamento, Detalhe do Orçamento, Clientes (lista + detalhe + form), Veículos (form), Settings, Recovery Key, Restore.
- **Build:** APK via EAS Build (plano gratuito), instalação direta no celular.
- **Custo:** R$ 0,00. Tudo roda local.
- **Extensibilidade garantida em:** Repository Pattern (trocar SQLite por API), `workshop.id` (singleton → tenant), schema espelhando Postgres do backend futuro, backup envelope com `version` (schema evoluível).

---

*Documento pronto para ser entregue ao Claude Code como prompt de scaffolding. Próximo passo recomendado: rodar o Claude Code com este MD como contexto, pedindo "implemente a Fase 1 inteira em commits pequenos, um item por commit, sem auto-commitar — apenas staged".*