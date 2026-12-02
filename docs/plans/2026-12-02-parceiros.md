# Parceiros — Plano de Implementação (Front + Back)

> Status: **plano, nada implementado ainda.** Data: 2026-12-02.
> Front: este repo (`C:\Workarea\T_YOU\olivetto`, Next.js 16.1.5).
> Back: **confirmado `C:\Workarea\T_YOU\oliveto_cont`** (NestJS + Prisma, prefixo global `/api`). Critério do usuário: o projeto de back da Oliveto com os commits e modificações mais recentes.
>
> | Repo | Último commit | Arquivo modificado mais recente (fora `.git`/build) |
> | --- | --- | --- |
> | `oliveto_cont` | **2026-06-21** `fix(security): harden auth, uploads, access control, and XSS` | **2026-07-09** (`.idea/workspace.xml`); 2026-06-25 (`postman/environments/…`); há alterações locais não commitadas em `postman/` |
> | `oliveto-api` (Spring) | 2026-02-23 (merge da PR #181) | 2026-06-16 (`.idea/workspace.xml`); código-fonte em 2026-03-05 |
> | `oliveto_api` | não é repo git | só pastas vazias (`auth/`, `firm/`, `people/`) |
>
> Também é o único que bate com o contrato do `CLAUDE.md` (refresh por cookie HttpOnly, envelope `{ data, _links }`).
>
> **Decisões tomadas:** logo por **upload no back (B1)** e back em **`oliveto_cont`**.

## 1. Objetivo

1. **Home:** seção "Parceiros." com grid de logos (tons de cinza sobre fundo cinza claro, 6 por linha × 2 linhas no desktop). Cada logo é um link (site, WhatsApp, Instagram, qualquer URL) com hover suave.
2. **Admin:** nova página no painel para ADMIN criar, editar, ativar/desativar, ordenar e remover parceiros (nome, logo, link).
3. **Back:** novo recurso `/partners` com endpoint público de listagem e CRUD ADMIN, no envelope `{ data, _links }`.

## 2. O que já existe (e muda o plano)

| Achado | Consequência |
| --- | --- |
| `src/components/organisms/partners-section.tsx` já existe (marquee com iniciais de bancos fixas no código), comentado em `src/app/page.tsx` | **Reescrever** o organismo, não criar outro. Remover o array fixo. |
| `next.config.mjs` → `images.unoptimized: true`, `output: "standalone"` | `next/image` não passa por otimizador: **não precisa de `remotePatterns`** hoje. Se a otimização for ligada depois, aí sim adicionar o host da API e/ou do storage. |
| CSP (`src/lib/config/csp.mjs` e `vercel.json`) → `img-src 'self' data: https:` | Qualquer imagem `https:` já carrega. Nenhuma das alternativas de logo exige mudar a CSP agora. |
| Capa de artigo já é "colar URL" (`sidebar-cover-section.tsx`) | Precedente de UX por URL, com os problemas conhecidos (link quebrado, tamanhos diferentes). |
| Deploy real é **Docker + Traefik em VPS** (`docker-compose.yml`, rede `oliveto`, `oliveto_api` no mesmo host). `vercel.json` existe, mas a produção não está na Vercel | Vercel Blob seria um fornecedor externo sem ganho de plataforma. |
| Não existe `src/app/api/revalidate/route.ts`, embora o `CLAUDE.md` e o `.env.example` (`REVALIDATE_SECRET`) o prevejam | Criar o route handler nesta entrega. |
| Dados públicos no servidor usam `fetch` nativo com `next: { revalidate: 3600 }` (`articlesService.getPublic*`) e `API_INTERNAL_URL` | Seguir o mesmo padrão, acrescentando `tags`. |
| Back já tem Multer (`@types/multer`), `ThrottlerGuard` global, `sanitize.util` (`stripHtml`), `@Public()` / `@Roles(Role.ADMIN)` e padrão de módulo em `tags/` | Reaproveitar. **Não** tem `sharp` nem `@nestjs/serve-static`: são dependências novas. |
| Admin: `src/app/admin/dashboard/*/page.tsx` são `"use client"` com abas (`artigos/page.tsx`); nav em `src/lib/constants/dashboard.ts`; rotas em `src/lib/config/routes.ts` | Seguir o mesmo padrão. |

## 3. Decisão sobre a logo

### Alternativa A: admin cola a URL da logo

| Camada | O que exige |
| --- | --- |
| Back | Só um campo `logoUrl` (string). Validação `@IsUrl({ protocols: ['https'], require_protocol: true })`, `MaxLength(2048)`. |
| Front | Input de texto + preview (igual à capa de artigo). Zod `z.string().url().startsWith("https://")`. |
| `next/image` | Nada hoje (unoptimized). Com otimização ligada, precisaria de `remotePatterns` com `hostname: "**"`, o que abre o otimizador para qualquer host. |
| CSP | Nada hoje (`img-src https:`). Se a CSP for endurecida para hosts explícitos, essa opção fica impossível de listar. |
| Validação | Só formato. Não dá para garantir que é imagem, nem o tamanho, a proporção ou que vai continuar no ar. |
| Custo | Zero. |
| Riscos | Link quebra (Instagram/CDN expira URL assinada), hotlink bloqueado, imagens pesadas, terceiros rastreiam o visitante da home pelo request da imagem, layout irregular. UX ruim para quem tem o arquivo PNG recebido no WhatsApp: precisa hospedar a imagem em outro lugar antes. |

### Alternativa B1: upload para storage do próprio back (volume Docker)

| Camada | O que exige |
| --- | --- |
| Back | `POST`/`PATCH /partners` em `multipart/form-data`. Multer `memoryStorage` com `limits.fileSize` (2 MB). Checagem de **magic bytes** (não confiar no `mimetype`). Aceitar PNG, JPEG e WebP. **Rejeitar SVG**, porque seria servido na origem da API e pode carregar script. `sharp` para normalizar: `resize` dentro de 480×240, WebP, remover EXIF. Gravar como `<uuid>.webp` num volume persistente; apagar o arquivo antigo ao trocar ou excluir. Servir com `@nestjs/serve-static` em `/api/uploads/partners/*` com `Cache-Control: public, max-age=31536000, immutable` e `X-Content-Type-Options: nosniff`. |
| Infra | Volume `oliveto_uploads` no `docker-compose.yml` da API e permissão de escrita no `Dockerfile`. Entrar no backup do VPS. |
| Front | Input de arquivo com preview local (`URL.createObjectURL`), Zod validando tipo e tamanho antes do envio, `FormData` no service. |
| `next/image` | Nada hoje. Como a API está em `https://olivetocontabilidade.com/api`, a imagem é **mesma origem** do site: com otimização ligada, basta um `remotePattern` exato. |
| CSP | Nada (`'self'` já cobre). |
| Custo | Zero além de alguns KB de disco. |
| Riscos | O backup do volume passa a ser responsabilidade nossa. Escala horizontal da API exigiria trocar para object storage, mitigado pela interface `PartnerLogoStorage` (abaixo). |

### Alternativa B2: upload para Vercel Blob (ou S3/R2)

| Camada | O que exige |
| --- | --- |
| Back ou Front | Token do storage (`BLOB_READ_WRITE_TOKEN` ou credenciais S3/R2) e SDK (`@vercel/blob` ou `@aws-sdk/client-s3`). Mesmo trabalho de validação e normalização da B1. |
| `next/image` / CSP | Host novo (`*.public.blob.vercel-storage.com` ou bucket). Com CSP endurecida, precisa entrar na lista. |
| Custo | A faixa gratuita cobre esse volume, mas adiciona fornecedor, conta, segredo e faturamento para ~12 imagens. |
| Quando vale | Se a API for escalar para mais de uma instância, ou se o front migrar de fato para a Vercel. |

### ✅ Decidido (usuário, 2026-12-02): **B1, upload no back com storage em volume Docker, atrás de uma interface**

As alternativas A e B2 ficam registradas acima só como histórico da decisão. Motivos:

- O admin tem o arquivo, não uma URL. A UX de upload é a que funciona para o escritório.
- A logo fica sob nosso controle, normalizada (mesmo formato, tamanho previsível, leve) e não quebra.
- Mesma origem: zero mudança em CSP e `next/image`, nenhum rastreio de terceiros na home.
- Infra já existente: Multer e o padrão de storage em disco (`EphemeralStorageService` do módulo calculator).
- `PartnerLogoStorage` como interface (`save(buffer) → { key, url }`, `remove(key)`) com implementação `LocalPartnerLogoStorage`. Trocar para R2/S3/Blob depois é uma classe nova, sem mexer em service ou controller.
- O modelo guarda `logoUrl` (string) e `logoKey` (chave interna). Assim, se um dia for preciso aceitar URL externa, o contrato já comporta. **Não** expor essa opção na UI v1 (YAGNI).

## 4. Contrato da API — `/partners`

Base: `NEXT_PUBLIC_API_URL` (já inclui `/api`).

| Método | Rota | Auth | Corpo / Query | Retorno | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/partners/active` | — | — | `ApiResponse<PublicPartner[]>` (só ativos, por `displayOrder` e depois `name`) | 200 |
| GET | `/partners` | ADMIN | — | `ApiResponse<Partner[]>` (todos) | 200 |
| GET | `/partners/:id` | ADMIN | — | `ApiResponse<Partner>` | 200 |
| POST | `/partners` | ADMIN | multipart: `name`, `linkUrl`, `logo` (arquivo), `displayOrder?`, `isActive?` | `ApiResponse<Partner>` | 201 |
| PATCH | `/partners/:id` | ADMIN | multipart, tudo opcional, `logo?` substitui o arquivo | `ApiResponse<Partner>` | 200 |
| DELETE | `/partners/:id` | ADMIN | — | — | 204 |

Sem paginação: lista curta (dezenas, no máximo). Se crescer, aplicar `page`/`limit` como em `/leads`.

```typescript
// Response shapes
interface PublicPartner {
  id: string;
  name: string;
  logoUrl: string;   // absolute URL, e.g. https://olivetocontabilidade.com/api/uploads/partners/<uuid>.webp
  linkUrl: string;
}

interface Partner extends PublicPartner {
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

Erros: `400` (validação, tipo ou tamanho de arquivo), `404` (`PARTNER_NOT_FOUND`), `413` (arquivo acima do teto do Multer), `401`/`403`.
HATEOAS: `self` + `collection` (igual a `tags`).
Rate limit: `/partners/active` herda o `ThrottlerGuard` global.

**Validação de `linkUrl`:** `@IsUrl({ protocols: ['http', 'https'], require_protocol: true })`, `MaxLength(2048)`. Isso bloqueia `javascript:` e `data:`. Exemplos válidos: `https://wa.me/5543...`, `https://instagram.com/...`, site.
**`name`:** `stripHtml`, 2–120 caracteres. **`displayOrder`:** int ≥ 0, default 0.
**Multipart:** os campos chegam como string. Usar `@Type(() => Number)` e uma transformação booleana explícita para `isActive` (`'true'`/`'false'`).

## 5. Revalidação da home (ISR por tag)

- A home é Server Component. `partnersService.getPublicActive()` usa `fetch(..., { next: { revalidate: 3600, tags: [CACHE_TAGS.PARTNERS] } })`.
- **On-demand:** depois de criar, editar ou remover, o **back** dispara um webhook fire-and-forget para o front, como o envio de e-mail: `POST {FRONT_REVALIDATE_URL}/api/revalidate` com header `x-revalidate-secret` (header, não query string, para o segredo não aparecer em log) e body `{ tag: "partners" }`.
  - No Docker: `FRONT_REVALIDATE_URL=http://oliveto_web:3000` (mesma rede `oliveto`).
  - Falha no webhook só gera log. O fallback de 1 h garante a atualização.
  - Por que no back e não no admin: o segredo não pode ir para o browser, e qualquer alteração pela API (Postman, script) também revalida.
- Front: `src/app/api/revalidate/route.ts` valida o segredo com `timingSafeEqual`, aceita só tags de uma allowlist (`partners`, `articles`) e chama `revalidateTag(tag, …)`.
  - ⚠️ No Next 16 a assinatura de `revalidateTag` mudou: pede um perfil como segundo argumento (`"max"` = stale-while-revalidate). Para o admin ver a mudança na hora, usar expiração imediata (`{ expire: 0 }`). **Confirmar** a assinatura exata na doc da 16.1 antes de implementar.
- **Build sem API:** em `next build` (Docker) a API pode não estar acessível. `getPublicActive` deve **capturar o erro e retornar `[]`**, e a seção some quando a lista está vazia. Sem isso o build quebra. O fallback de 1 h e o webhook preenchem depois.

## 6. UI

### Home: `PartnersSection` (organismo, Server Component)

- Recebe `partners: PublicPartner[]` por props (o organismo não faz fetch). Retorna `null` se a lista estiver vazia.
- **Mostra todos os parceiros ativos** (sem limite de 12), em quantas linhas forem precisas. ✅ Decidido pelo usuário.
- **Medidas do design. Fonte principal: o PDF da home `D:\Downloads\home.pdf`**, enviado pelo usuário (artboard de 2000 px, valores lidos dos vetores do PDF e conferidos na página renderizada). O Figma fica só para o que faltar; ele também não estava acessível (sem permissão de edição na conta conectada).
  - **Posição:** depois de "Depoimentos." e antes do footer (`TestimonialsSection` → `PartnersSection` → `Footer`).
  - **Fundo da seção:** `#A1A1A1` em largura total. O resto da página é `#2E2E2E`, então a seção é uma faixa clara. Criar o token `--color-partners-bg` em `globals.css`, sem hex solto no JSX.
  - **Título:** "Parceiros.", preto (`#000`), no mesmo estilo dos outros títulos de seção ("Serviços.", "Depoimentos.": 22 px no artboard, mesma fonte). Reusar a classe/componente de título dessas seções. Alinhado à esquerda da coluna de conteúdo.
  - **Coluna de conteúdo:** x 335 → 1665 (1330 px), a mesma das outras seções. Usar o mesmo container (`max-w` / `px`) de `TestimonialsSection`.
  - **Espaçamentos (artboard):** topo da seção → título 44 px; título → grid ~18 px; fim do grid → fim da seção 71 px.
  - **Grid:** 6 colunas, células **quadradas** (~212 px), espaço entre células ~10 px. A logo fica centralizada na célula com `object-contain` e respiro interno. Logos de proporções diferentes ficam alinhadas.
- **Breakpoints.** O PDF só tem o desktop, então os breakpoints abaixo são proposta minha, seguindo a regra do usuário (no máximo 6 por linha, menos no responsivo): `grid-cols-2` (mobile) → `sm:grid-cols-3` (≥640) → `md:grid-cols-4` (≥768) → `lg:grid-cols-6` (≥1024). As células continuam quadradas (`aspect-square`) e o gap acompanha.
- Cor: logos sempre sem cor, como no PDF, **via CSS** (`grayscale`), e um pouco apagadas (`opacity-60`). O arquivo guarda a logo colorida.
- Título: "Parceiros e Clientes." (pedido do usuário em 2026-12-02; o PDF tem "Parceiros.").
- **Hover/focus (molécula `PartnerLogoLink`). ✅ Decidido (revisado em 2026-12-02): sem cor nunca; no hover a logo vai de `opacity-60` para `opacity-100`, continuando em cinza**, com leve `scale-[1.04]`, em `transition duration-300 ease-out`. O mesmo efeito vale para `focus-visible`, com anel de foco visível. `motion-reduce:transition-none motion-reduce:transform-none` respeita `prefers-reduced-motion`. Sem Framer Motion: CSS basta, e o componente continua Server Component. Em touch (sem hover) as logos ficam cinza com 60% de opacidade.
- Link: `<a href target="_blank" rel="noopener noreferrer">`, `aria-label="{name} (abre em nova aba)"`, `alt={name}` na imagem. Lista semântica (`<ul>/<li>`) dentro de `<section aria-labelledby>`.
- `next/image` com `width`/`height` fixos (ex.: 160×80) para evitar CLS. Imagens abaixo da dobra ficam com lazy padrão.

### Admin: `/admin/dashboard/parceiros`

- `ROUTES.ADMIN.DASHBOARD.PARCEIROS`, item "Parceiros" (ícone `Handshake`) no menu em `lib/constants/dashboard.ts`.
- Abas `list | create | edit`, no padrão de `artigos/page.tsx`.
- **Lista:** tabela (organismo `data-table` existente) com miniatura, nome, link (truncado, abre em nova aba), ordem, switch ativo/inativo (PATCH só com `isActive`) e ações editar/excluir. Exclusão com `AlertDialog` de confirmação.
- **Formulário** (RHF + Zod): nome, link, logo (input de arquivo com preview, obrigatório no create e opcional no edit), ordem, ativo. Botão desabilitado com `isSubmitting` / `isPending`.
- Estados: skeleton no loading, `Empty` ("Nenhum parceiro cadastrado"), toast de erro via `getFriendlyErrorMessage`.
- Reordenar: v1 com campo numérico `displayOrder`. Drag-and-drop fica para depois, se pedirem.

## 7. Arquivos — Back (`oliveto_cont`)

> **Status (2026-12-02): Fase B implementada** na branch `feat/partners`, sem commit e sem push. 523 testes passando (58 novos), lint ok, `nest build` ok. Diferenças em relação ao rascunho abaixo:
> - **Só `logoKey` no banco, sem coluna `logoUrl`.** O mapper monta a URL a partir de `PUBLIC_API_URL`, então trocar de domínio não exige migração de dados.
> - **Sem `@nestjs/serve-static`.** O fallback SPA da v4 faz `stat` de `index.html` a cada arquivo inexistente, o que daria 500 para uma logo apagada. No lugar, `registerPartnerLogoStatic()` (`useStaticAssets` nativo, sem dependência nova) é chamado no `main.ts` depois do helmet. A única dependência nova é `sharp`.
> - **A API roda em subdomínio próprio** (`api.olivetocontabilidade.com`, pelo Traefik), então a logo **não** é mesma origem do site. A rota estática envia `Cross-Origin-Resource-Policy: cross-origin`, porque o default `same-origin` do helmet bloquearia a imagem. A CSP do front (`img-src https:`) já cobre esse host.
> - Normalização em `processor/partner-logo.processor.ts`, separada do storage: trocar para R2/S3 mantém o mesmo processamento.
> - `isActive` em multipart usa o transform explícito `toBoolean`: o pipe global com `enableImplicitConversion` transformaria `"false"` em `true`.
> - `feat/partners` saiu de `security/vibesec-hardening` (branch que estava ativa), que é `main` + 1 commit de segurança ainda não mergeado. Esse commit vai junto na PR.
> - Postman: nova pasta `postman/collections/Oliveto API/Parceiros/`. O `oliveto-api.postman_collection.json` legado não foi alterado.

**Criar**

```
prisma/migrations/<timestamp>_add_partners/migration.sql
src/modules/partners/
├── constants/partners.constants.ts        # PARTNERS_ROUTES, PARTNER_ACTIONS, error messages, LOGO limits/mime allowlist
├── dto/create-partner.request.ts
├── dto/update-partner.request.ts           # PartialType(CreatePartnerRequest)
├── dto/partner.response.ts
├── dto/public-partner.response.ts
├── entity/partner.entity.ts
├── exception/partner-not-found.exception.ts
├── exception/invalid-partner-logo.exception.ts
├── mapper/partner.mapper.ts                # entity → response (builds absolute logoUrl)
├── repository/partners.repository.ts       # Prisma only + P2025 → NotFound
├── resource/partners.controller.ts         # FileInterceptor('logo', { limits })
├── service/partners.service.ts             # stripHtml, logo swap/cleanup, triggers revalidation
├── storage/partner-logo-storage.ts         # interface + injection token
├── storage/local-partner-logo-storage.service.ts  # sharp → webp, uuid filename, unlink
├── validation/partner-logo.validator.ts    # magic bytes + size
├── types/partner-logo.type.ts              # { key, url }
└── partners.module.ts
src/modules/revalidation/
├── revalidation.module.ts
└── front-revalidation.client.ts            # fire-and-forget POST, timeout 3s, logs on failure
test/modules/partners/
├── partners.controller.spec.ts
├── partners.service.spec.ts
├── partner-logo.validator.spec.ts
└── local-partner-logo-storage.service.spec.ts
```

**Alterar**

- `prisma/schema.prisma`, novo model:
  ```prisma
  model Partner {
    id           String   @id @default(cuid())
    name         String   @db.VarChar(120)
    logoUrl      String   @map("logo_url") @db.VarChar(2048)
    logoKey      String?  @map("logo_key") @db.VarChar(255)
    linkUrl      String   @map("link_url") @db.VarChar(2048)
    displayOrder Int      @default(0) @map("display_order")
    isActive     Boolean  @default(true) @map("is_active")
    createdAt    DateTime @default(now()) @map("created_at")
    updatedAt    DateTime @updatedAt @map("updated_at")

    @@index([isActive, displayOrder])
    @@map("partners")
  }
  ```
  `cuid()` basta: o id não dá acesso a nada no público.
- `src/app.module.ts`: registrar `PartnersModule`, `RevalidationModule` e `ServeStaticModule.forRoot({ rootPath: PARTNER_LOGO_STORAGE_DIR, serveRoot: '/api/uploads/partners', serveStaticOptions: { immutable: true, maxAge: '1y', index: false, dotfiles: 'deny' } })`. Confirmar que o `JwtAuthGuard` global não intercepta a rota estática (serve-static roda como middleware Express, antes dos guards).
- `package.json`: `sharp`, `@nestjs/serve-static` (e `file-type` se não usar o `sharp().metadata()` para detectar o formato).
- `.env.example` / `ConfigModule`: `PARTNER_LOGO_STORAGE_DIR` (default `./uploads/partners`), `PARTNER_LOGO_MAX_MB` (2), `PUBLIC_API_URL` (para montar o `logoUrl` absoluto), `FRONT_REVALIDATE_URL`, `REVALIDATE_SECRET`.
- `docker-compose.yml`: volume `oliveto_uploads:/app/uploads`. `Dockerfile`: `mkdir -p /app/uploads && chown` para o usuário do runtime.
- `postman/` + `oliveto-api.postman_collection.json`: pasta Partners.
- `CLAUDE.md` do back: seção do módulo, novas envs, nota "SVG não é aceito em logo".

## 8. Arquivos — Front (este repo)

**Criar**

```
src/lib/types/partner.ts                         # PublicPartner, Partner, PartnerFormValues (shared: components can't import features)
src/lib/constants/partners.ts                    # section copy ("Parceiros."), admin labels, LOGO_ACCEPT, LOGO_MAX_BYTES
src/lib/config/cache-tags.ts                     # CACHE_TAGS = { PARTNERS: "partners", ARTICLES: "articles" }
src/services/partners.service.ts                 # getPublicActive (fetch + tags, returns [] on error), list, getById, create/update (FormData), delete
src/features/partners/schemas/partner.schema.ts  # Zod: name, linkUrl (http/https), logo (File, type/size; required on create), displayOrder, isActive
src/features/partners/hooks/usePartners.ts       # useQuery list + create/update/delete/toggle mutations (pattern of useTags)
src/features/partners/components/partner-form/partner-form.tsx
src/features/partners/components/partner-form/partner-logo-field.tsx   # file input + preview, revokeObjectURL on unmount
src/features/partners/components/partners-table/partners-table.tsx
src/features/partners/components/partners-table/partners-columns.tsx
src/features/partners/components/partners-admin-view.tsx  # "use client" tabs container
src/features/partners/index.ts
src/components/molecules/partner-logo-link.tsx   # CVA variants, a11y, next/image
src/app/admin/dashboard/parceiros/page.tsx       # server wrapper: generateMetadata + <PartnersAdminView/>
src/app/api/revalidate/route.ts                  # POST, secret header, tag allowlist, revalidateTag
tests/components/organisms/partners-section.test.tsx
tests/components/molecules/partner-logo-link.test.tsx
tests/features/partners/partner-form.test.tsx
tests/features/partners/partner.schema.test.ts
tests/integration/hooks/usePartners.test.tsx     # MSW
tests/services/partners.service.test.ts          # getPublicActive returns [] on failure
tests/app/api/revalidate.route.test.ts           # 401 bad secret, 400 unknown tag, 200 calls revalidateTag
```

**Alterar**

- `src/components/organisms/partners-section.tsx`: reescrever (Server Component, recebe `partners`, grid, sem array fixo, sem `useEffect`).
- `src/app/page.tsx`: `async`, buscar `partnersService.getPublicActive()` e descomentar `<PartnersSection partners={partners} />` logo depois de `TestimonialsSection` e antes do `Footer` (posição do design). Adicionar `generateMetadata` se ainda não houver.
- `src/lib/config/routes.ts`: `ADMIN.DASHBOARD.PARCEIROS = "/admin/dashboard/parceiros"`.
- `src/lib/config/query-keys.ts`: `PARTNERS: { ALL: ["partners"], LIST: ["partners", "list"], DETAIL: (id) => ["partners", "detail", id] }`.
- `src/lib/constants/dashboard.ts`: item de menu "Parceiros".
- `src/lib/env.ts`: `REVALIDATE_SECRET: z.string().min(32).optional()` (server-only). O route handler responde 503 se o segredo estiver ausente.
- `.env.example` e `docker-compose.yml` (já passa `REVALIDATE_SECRET`, só conferir).
- `CLAUDE.md`: contrato `/partners`, query keys, `CACHE_TAGS`, rota admin. Aproveitar para corrigir os caminhos que divergem do código real (`src/lib/config/*` em vez de `src/config/*`, `src/lib/types/*` em vez de `src/types/*`).
- `CHANGELOG.md`.

**Não alterar:** `next.config.mjs` (unoptimized), `csp.mjs` e `vercel.json` (o `img-src` já cobre a mesma origem). Anotar no `CLAUDE.md`: "se ligar a otimização de imagens, adicionar `remotePatterns` para o host da API".

## 9. Testes (cenários obrigatórios do `CLAUDE.md`)

| Tipo | Front | Back |
| --- | --- | --- |
| Happy path | Seção renderiza N links com `href`/`alt` corretos; form cria e edita com `FormData` | CRUD no service/controller; `/active` filtra e ordena |
| Validação | Zod: link sem protocolo, `javascript:`, arquivo SVG, arquivo > 2 MB, logo ausente no create | DTO: `linkUrl` inválido; validator: SVG renomeado `.png` (magic bytes), arquivo grande |
| Loading | Skeleton na lista; botão desabilitado no submit | — |
| Erro | Toast com mensagem amigável; `getPublicActive` retorna `[]` e a seção some | 404; falha no webhook não derruba o request; storage limpa o arquivo novo se o DB falhar |
| A11y | `role="list"`, `aria-label` com "abre em nova aba", label associado ao input de arquivo | — |
| Segurança | Route handler: segredo errado → 401, tag fora da allowlist → 400 | ADMIN-only nos mutáveis (403 para EDITOR/USER); `stripHtml` no nome |

## 10. Ordem de execução

**Fase B, back-end (primeiro: o front depende do contrato)**

1. Em `oliveto_cont`, criar a branch `feat/partners`. Antes, verificar as alterações locais não commitadas em `postman/` (são do usuário, não mexer).
2. Prisma: model + migration + `prisma generate`.
3. Módulo `partners`: constants → dto → entity → exception → mapper → repository → service (sem logo) → controller. Specs junto (TDD).
4. Logo: `PartnerLogoStorage` + implementação local com `sharp` + validator + `FileInterceptor` + `ServeStaticModule`. Specs.
5. `RevalidationModule` + chamada no service após create/update/delete.
6. Env, Docker volume, Postman, `CLAUDE.md`. Rodar `npm test`, `npm run build` e um teste manual via Swagger/Postman (upload, GET da imagem, cache headers).

**Fase F, front-end**

7. Types, constants, `CACHE_TAGS`, `QUERY_KEYS`, `ROUTES`, env.
8. `partners.service.ts` + testes (MSW).
9. `src/app/api/revalidate/route.ts` + testes.
10. `PartnerLogoLink` + `PartnersSection` + `page.tsx` + testes. Conferir no browser: grid 6/3/2, hover, foco por teclado, reduced-motion.
11. Schema Zod + `usePartners` + componentes do admin + página + nav. Testes.
12. Ponta a ponta local (API + front no Docker): cadastrar 12 parceiros pelo admin → webhook → home atualizada sem rebuild.
13. `npm run lint`, `npm run test`, `npm run build` (inclusive com a API fora do ar, para validar o fallback `[]`), Lighthouse na home. Docs e CHANGELOG.

As fases B e F podem correr em paralelo a partir do passo 7 se o contrato da seção 4 for congelado. O front pode mockar com MSW até a API existir.

### Status da fase F (2026-12-02)

Implementada em `olivetto` (working tree; branch `feat/partners` criada, mas a pasta continua em `main` porque é compartilhada; nada commitado). Rode `git switch feat/partners` antes de commitar.

**Desvios em relação à lista acima**

- `partners-table.tsx` não foi criado: a tabela usa o `DataTable` existente com `partners-columns.tsx`. Também foi criado `partner-delete-dialog.tsx`.
- `PartnerLogoLink` não usa CVA (não tem variantes). O teste dele está dentro de `partners-section.test.tsx`, não em arquivo separado.
- `usePartners` é testado com `vi.spyOn` no service, sem MSW: o MSW está no `package.json`, mas o setup que o ligaria (`tests/setup.ts`) não existe. Está em `tests/features/partners/usePartners.test.tsx`.
- `REVALIDATE_SECRET_HEADER` fica em `lib/config/cache-tags.ts`: um route handler do Next só pode exportar handlers.
- `partnersService` manda `FormData` com `Content-Type: multipart/form-data` explícito. O axios do projeto tem JSON como padrão e serializaria o `FormData`.
- A correção dos caminhos `src/config/*` → `src/lib/config/*` no `CLAUDE.md` não foi feita (fora do escopo desta tarefa).

**Resultados**

- `tsc --noEmit`: 0 erros.
- Testes novos: 6 arquivos, 38 testes, todos passando. `npm run test` não roda nenhum teste do projeto, nem os antigos: `vitest.config.mts` aponta para `tests/setup.ts`, que não existe. Os testes novos rodam com uma config temporária equivalente, sem `setupFiles`.
- `npm run lint`: o `eslint` não está instalado no `node_modules` (problema anterior a este trabalho).
- `next build`: OK. `/` é ISR 1h, `/api/revalidate` é dinâmica e `/admin/dashboard/parceiros` é estática. Foi feito numa cópia do projeto, porque um `next dev` rodando na pasta trava o `.next`.

**Ponta a ponta (2026-12-02, local):** migration aplicada no Postgres do Docker (`oliveto-postgres`, porta 5544). API (`node dist/main`) e front (`next build` + `next start`) rodando juntos com `REVALIDATE_SECRET` igual nos dois. Funcionou: login no admin, criar (pela UI e pela API), editar, excluir, preview da logo, logo servida com `Cache-Control: immutable` e CORP `cross-origin`, home atualizada sem rebuild a cada mudança (revalidação), seção some sem parceiros, arquivos de logo apagados junto com o registro, grid 2/3/4/6 em 375/640/768/1440, efeito no hover e no foco por teclado com anel visível.

**Corrigido durante o teste:**
- CSP `img-src` sem `blob:` bloqueava o preview da logo no admin (também em produção). Adicionado em `csp.mjs` e `vercel.json`, com teste em `tests/security/csp-img-src.test.ts`.
- O back chamava `/api/revalidate` sem barra final; com `trailingSlash: true` o front respondia 308. O back agora chama `/api/revalidate/`.

**Observações:**
- Local, a API é `http://localhost:8080` e o CSP só libera imagens `https:`, então as logos não aparecem em `next dev` (em produção a API é https). No teste, o CSP foi afrouxado só na cópia do build.
- `tests/security/vercel-config.test.ts` já esperava `vercel.json` igual a `getCsp(false)`, e eles divergem (domínios da Vercel). Falharia mesmo antes desta mudança.

**Pendente:** reduced-motion e Lighthouse não conferidos; build da imagem Docker do back com `sharp` não testado.

## 11. Em aberto

Nada em aberto. Decisões registradas em 2026-12-02: back em `oliveto_cont`, logo por upload no back (B1), logos sem cor e opacidade no hover, título "Parceiros e Clientes.", todos os ativos (no máximo 6 por linha), layout tirado do PDF (seção 6).

## 12. Fora de escopo (notado de passagem)

- Back: `src/modules/tags/` tem `tags.controller.ts` / `tags.service.ts` duplicados na raiz do módulo, além dos de `resource/` e `service/` (o módulo usa estes). Candidatos a remoção.
- Front: o `CLAUDE.md` descreve uma árvore (`src/config`, `src/types`, barrels por pasta) que não bate com o código atual.
