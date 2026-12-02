# Usuários (painel admin) + role SUPER_ADMIN — Plano de Implementação (Front + Back)

> Status: **aprovado com ajuste (2026-12-02): sem link de reset por e-mail; o painel define a senha diretamente.** Implementado nas branches `feat/users-admin` dos dois repos, **sem commit** (aguardando revisão).
> Front: este repo (`olivetto`, Next.js 16). Back: `oliveto_cont` (NestJS + Prisma, prefixo `/api`).
> Branch `feat/users-admin` criada nos dois repos. **Nada de push/merge sem pedido explícito** (push na `main` = deploy em produção).
> Referência de padrão: módulo Parceiros (`src/modules/partners` no back, `src/features/partners` e `/admin/dashboard/parceiros` no front).

## 1. Objetivo

1. Nova página **`/admin/dashboard/usuarios`**, visível só para `ADMIN` e `SUPER_ADMIN`: listar, criar e editar usuários (nome, e-mail, role, avatar) e **definir uma senha nova** para um usuário (sem e-mail).
2. Nova role **`SUPER_ADMIN`**, acima de `ADMIN`. Roles abaixo dela não editam, rebaixam, excluem nem trocam a senha de um `SUPER_ADMIN`.
3. Promover `caetanojpo@gmail.com` e `pedro.gomes-1999@hotmail.com` a `SUPER_ADMIN` **por migration** (aplicada pelo `prisma migrate deploy` no boot do container).
4. `SUPER_ADMIN` precisa ter, no mínimo, todos os acessos de `ADMIN` nos dois repos.

## 2. O que já existe (e muda o plano)

| Achado | Consequência |
| --- | --- |
| Back: `RolesGuard` global (`main.ts`) faz `requiredRoles.includes(user.role)` | Com uma role nova, **todo** `@Roles(Role.ADMIN)` (26 endpoints: articles, leads, tags, partners, analytics, users, `/auth/register`) recusaria o `SUPER_ADMIN`. Corrigir **no guard**, por hierarquia, e não endpoint por endpoint. |
| Back: `UsersController` já tem `GET /users` (ADMIN), `PATCH /users/:id/role` (ADMIN, bloqueia a própria role), `GET/PATCH /users/me` | Reaproveitar. Faltam: criar com role, editar outro usuário, checagem de hierarquia, troca de senha de outro usuário. |
| Back: `MailService` **só escreve log**. Não manda e-mail nenhum, nem o alerta de `POST /leads` | O "e-mail ao admin" hoje não existe de fato. Ver seção 5. |
| Back: pacote `resend@2` já instalado; `RESEND_API_KEY` e `FROM_EMAIL` são **obrigatórios** no Joi e estão no `.env`/`.env.prd` | Existe um valor configurado em produção. Não sei se a chave é válida nem se o domínio foi verificado no Resend. |
| Back: a role vai no access token (15 min); `/auth/refresh` relê o usuário do banco | Depois da migration, os dois usuários viram `SUPER_ADMIN` no próximo refresh (até 15 min) ou novo login. |
| Back: refresh token revogado só por `jti` (Redis); não há "derrubar todas as sessões do usuário" | Uma troca de senha não derrubaria sessões abertas. Adiciono `passwordChangedAt` (seção 6.4). |
| Front: **nenhuma** checagem de role. `AuthGuard` só verifica login; o sidebar mostra tudo para qualquer usuário logado | `SUPER_ADMIN` já enxerga tudo no front. Só a página de Usuários (e o item do menu) passa a filtrar por role. |
| Front: `Role` em `src/lib/types/api.types.ts` | Adicionar `SUPER_ADMIN`. |
| Front: `authService.register` tipa o retorno como `AuthTokenResponse`, mas o back devolve o usuário criado desde o hardening | Não é usado pelo painel novo (vou usar `POST /users`). Corrigir o tipo de passagem (Boy Scout). |
| Deploy: o script do Action não tem `set -e`, e o `docker-compose.yml` do servidor tem alteração local que trava o `git pull` | Risco: o push "passa" e o servidor continua na versão antiga, **sem** rodar a migration. Checar `git status` no servidor antes do deploy (seção 9). Fora do escopo corrigir o workflow aqui. |

## 3. Regras de permissão

Hierarquia: `USER (0) < EDITOR (1) < ADMIN (2) < SUPER_ADMIN (3)`. Uma função pura `isRoleAtLeast(role, min)` em cada repo.

| Regra | Onde é aplicada |
| --- | --- |
| R1. `@Roles(X)` aceita qualquer role com rank ≥ X. `SUPER_ADMIN` passa em tudo que é `ADMIN`. | `RolesGuard` (back) |
| R2. Painel de Usuários e todas as rotas `/users` de gestão: `ADMIN` ou `SUPER_ADMIN`. | `@Roles(Role.ADMIN)` + R1 (back); item de menu e página filtrados (front) |
| R3. Ninguém age (editar dados, mudar role) sobre um usuário de rank **maior** que o seu. `ADMIN` não mexe em `SUPER_ADMIN`; `ADMIN` mexe em `ADMIN`, `EDITOR`, `USER`. | `UserAccessPolicy` no service (back) → **403**; botões desabilitados com tooltip (front) |
| R4. Só se atribui role de rank ≤ ao seu (na criação e na troca). `ADMIN` não cria nem promove `SUPER_ADMIN`. | Policy (back) → 403; select só lista roles permitidas (front) |
| R5. Ninguém muda a própria role (regra que já existe). Consequência: sempre sobra ao menos um `SUPER_ADMIN` (quem está agindo). | Policy (back); campo role desabilitado na própria linha (front) |
| R6. Editar o próprio nome/e-mail/avatar pelo painel é permitido. | Policy (back) |
| R6b. **Senha:** `SUPER_ADMIN` altera a de qualquer usuário. `ADMIN` altera a própria e a de usuários com role **menor** que ADMIN (EDITOR, USER); não altera a de outro ADMIN nem a de SUPER_ADMIN. | Policy (back) → 403; botão "Alterar senha" desabilitado (front) |
| R7. Excluir usuário: **fora desta entrega** (o `Article.authorId` não tem `onDelete`; excluir exigiria decidir o destino dos artigos). A regra R3 já cobre exclusão quando ela existir. | — |

O front só espelha as regras para UX; o back é a fonte da verdade e devolve 403 em qualquer violação.

## 4. Contrato da API

Tudo com envelope `{ data, _links }` / `{ data, meta, _links }`, erros `{ error: { statusCode, code, message } }`.

| Método | Rota | Auth | Corpo / Query | Retorno | Status | Novo? |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/users` | ADMIN+ | `page`, `limit` (máx. 100) | `ApiListResponse<User>` ordenado por `createdAt` | 200 | ajuste (ordenação) |
| POST | `/users` | ADMIN+ | `{ name, email, password, role, avatarUrl? }` | `ApiResponse<User>` | 201 / 409 e-mail / 403 R4 | **novo** |
| PATCH | `/users/:id` | ADMIN+ | `{ name?, email?, avatarUrl? \| null }` | `ApiResponse<User>` | 200 / 403 R3 / 404 / 409 | **novo** |
| PATCH | `/users/:id/role` | ADMIN+ | `{ role }` | `ApiResponse<User>` | 200 / 403 R3-R5 / 404 | ajuste (policy) |
| PATCH | `/users/:id/password` | ADMIN+ | `{ password }` (mesma validação do cadastro: string, ≥ 8) | — | 204 / 403 R6b / 404 | **novo** |

`/auth/register` continua como está (ADMIN+, sem role no corpo). O painel usa `POST /users`.

Tipos (front, `src/lib/types/api.types.ts` e `src/lib/types/user.ts`):

```ts
export enum Role { SUPER_ADMIN = "SUPER_ADMIN", ADMIN = "ADMIN", EDITOR = "EDITOR", USER = "USER" }
interface CreateUserPayload { name: string; email: string; password: string; role: Role; avatarUrl?: string }
interface UpdateUserPayload { name?: string; email?: string; avatarUrl?: string | null }
interface ChangeUserPasswordPayload { password: string }
```

## 5. Decisão sobre o e-mail de reset

**Fora do escopo, por decisão do usuário.** No lugar do link por e-mail, o painel define a senha diretamente (`PATCH /users/:id/password`, regra R6b).

Para referência futura: seria possível sem custo (o pacote `resend` já está instalado e o plano gratuito cobre 3.000 e-mails/mês; exigiria verificar o domínio no Resend). Achado lateral que continua valendo: o `MailService` é um stub que só escreve log, então o alerta de novo lead nunca foi enviado de fato.

Ao trocar a senha, o back grava `passwordChangedAt`, e o `/auth/refresh` recusa refresh tokens emitidos antes disso: as outras sessões do usuário caem em até 15 min (validade do access token).

## 6. Back-end (`oliveto_cont`)

### 6.1 Role e guard
- `prisma/schema.prisma`: `enum Role { SUPER_ADMIN ADMIN EDITOR USER }`.
- `src/common/types/enums.ts`: `SUPER_ADMIN`.
- `src/common/auth/role-hierarchy.ts` (novo): `ROLE_RANK`, `isRoleAtLeast(role, min)`.
- `src/common/guards/roles.guard.ts`: `requiredRoles.some((min) => isRoleAtLeast(user.role, min))`.

### 6.2 Migrations (duas, porque o Postgres não deixa usar um valor de enum na mesma transação em que ele foi criado)
- `20261203000000_add_super_admin_role/migration.sql`: `ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';`
- `20261203000100_users_admin/migration.sql`:
  - `ALTER TABLE "users" ADD COLUMN "password_changed_at" TIMESTAMP(3);`
  - `UPDATE "users" SET "role" = 'SUPER_ADMIN' WHERE "email" IN ('caetanojpo@gmail.com', 'pedro.gomes-1999@hotmail.com');` Idempotente; se algum e-mail não existir no ambiente (ex.: banco local), simplesmente não altera nada.

### 6.3 Módulo users
- `dto/create-user.request.ts`: acrescentar `role` (`@IsEnum(Role)`), `name` com `MaxLength(120)` e `stripHtml`.
- `dto/update-user.request.ts`: `AdminUpdateUserRequest` (`name?`, `email?`, `avatarUrl?` https ou `null`).
- `policy/user-access.policy.ts` (novo): `assertCanManage(actor, target)`, `assertCanAssign(actor, role)`, `assertNotSelf(actor, targetId)`, lançando `UserActionForbiddenException` (403) com mensagens em constantes.
- `service/users.service.ts`: `createByAdmin`, `updateByAdmin`, `updateRole` (com policy), `requestPasswordReset`; `list` com `orderBy createdAt`.
- `repository/users.repository.ts`: `findMany` ordenado, `update` aceitando `email` (409 já mapeado).
- `resource/users.controller.ts`: `POST /users`, `PATCH /users/:id`, `PATCH /users/:id/password`, `enrichEvent` em todos (sem e-mail nem senha no evento).

### 6.4 Troca de senha pelo painel
- `dto/change-user-password.request.ts`: `{ password }` com `@IsString() @MinLength(8)` (igual ao `CreateUserRequest`).
- `UsersService.changePassword(actor, id, dto)`: policy R6b, hash bcrypt, grava `passwordChangedAt = now()`.
- `PATCH /users/:id/password` → 204.
- `auth.service.ts` → `refresh`: recusa refresh token com `iat` anterior a `passwordChangedAt`.

### 6.5 Testes (Jest, em `test/modules/...`)
- `roles.guard.spec.ts`: SUPER_ADMIN passa em `@Roles(ADMIN)`; EDITOR não.
- `user-access.policy.spec.ts`: matriz ator × alvo × ação (R3–R6).
- `users.service.spec.ts` / `users.controller.spec.ts`: criar com role, editar, 403s, 409.
- `users.service.spec.ts`: troca de senha (hash gravado, `passwordChangedAt`, 403 conforme R6b).
- `auth.service.spec.ts`: refresh anterior a `passwordChangedAt` → 401.

## 7. Front-end (este repo)

### 7.1 Base
- `src/lib/types/api.types.ts`: `Role.SUPER_ADMIN`.
- `src/lib/auth/roles.ts` (novo): `ROLE_RANK`, `isRoleAtLeast`, `canManageUser(actor, target)`, `getAssignableRoles(actor)`.
- `src/lib/constants/users.ts` (novo): textos PT-BR (`USERS_ADMIN`), `ROLE_LABELS` (Super admin, Administrador, Editor, Usuário), limites de campos.
- `src/lib/config/routes.ts`: `ADMIN.DASHBOARD.USUARIOS = "/admin/dashboard/usuarios"`.
- `src/lib/config/query-keys.ts`: `USERS.ALL`, `USERS.LIST(filters)`.

### 7.2 Menu
- `src/lib/constants/dashboard.ts`: item "Usuários" (`Users` do lucide) com `minRole: Role.ADMIN`.
- `src/components/molecules/sidebar-navigation.tsx`: filtra por `minRole` usando o usuário do `useAuthStore` (o componente recebe a role por prop para não importar store em molécula? Já importa `features/leads` hoje; sigo o padrão existente e filtro dentro dele).

### 7.3 Feature `src/features/users/`
- `services/users.service.ts` (em `src/services/`): `list`, `create`, `update`, `changeRole`, `changePassword`.
- `hooks/useUsers.ts`: lista + mutations (toasts e `getFriendlyErrorMessage`, invalidação de `USERS.ALL`; se o usuário editado é o próprio, invalida `AUTH.ME`).
- `schemas/user.schema.ts`: Zod de criar/editar (senha + confirmação só no criar; avatar https opcional).
- `components/users-admin-view.tsx`: mesmo layout de Parceiros (lista ↔ formulário).
- `components/users-table/users-columns.tsx`: avatar, nome, e-mail, role (badge), criado em, ações (editar, alterar senha). Ações desabilitadas quando `!canManageUser` com `title` explicando.
- `components/user-form/user-form.tsx`: nome, e-mail, role (select com `getAssignableRoles`, desabilitado na própria conta), avatar URL com preview, senha inicial (só criação).
- `components/user-password-dialog.tsx`: diálogo com senha nova + confirmação (RHF + Zod), desabilitado conforme R6b.
- Botão "Gerar senha" (criação e diálogo): `lib/utils/generate-password.ts` com `crypto.getRandomValues` (20 caracteres, maiúsculas, minúsculas, números e símbolos, sem caracteres ambíguos), preenche senha + confirmação e mostra a senha em texto com botão "Copiar" enquanto o campo não for editado à mão.
- Edição salva em duas chamadas quando a role muda (`PATCH /users/:id` e `PATCH /users/:id/role`), só as que mudaram.

### 7.4 Páginas
- `src/app/admin/dashboard/usuarios/page.tsx`: `generateMetadata` (noindex) + `<UsersAdminView />`.
- `src/features/auth/components/RequireRole.tsx`: mostra "Acesso restrito" para quem não é ADMIN+ (o back já recusa; isto evita uma tela quebrada).

### 7.5 Testes (Vitest)
- `src/lib/auth/roles.test.ts`: matriz de permissões.
- `user.schema` (validação), `users-admin-view` (lista renderiza, ações bloqueadas para SUPER_ADMIN quando o ator é ADMIN), `sidebar-navigation` (item some para EDITOR), diálogo de senha (confirmação diferente, sucesso).

## 8. Ordem de execução

1. Back: role + hierarquia no guard + testes do guard.
2. Back: migrations (enum; tabela/coluna/promoção) + `prisma generate`.
3. Back: policy + endpoints de usuários + testes.
4. Back: troca de senha (`PATCH /users/:id/password`, `passwordChangedAt`) + testes.
5. Back: `npm run lint`, `npx tsc --noEmit`, `npm test`. **Sem commit** (pedido do usuário).
6. Front: tipos, roles helper, constantes, rotas, query keys, client.
7. Front: service + hooks + schema + componentes + páginas + menu.
8. Front: `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; verificação no navegador com o dev server (lista, criar, editar, permissões, troca de senha). **Sem commit.**
9. Atualizar `CLAUDE.md` dos dois repos (contrato, roles) e `.env.example` do back.

## 9. Deploy (quando você pedir)

1. **Ordem:** back primeiro (migration + endpoints), depois front. O front novo com back antigo só falharia nas chamadas novas.
2. No servidor, antes do push: `cd ~/workarea/oliveto-cont-api && git status` (e no repo do front). Se o `docker-compose.yml` aparecer modificado, `git checkout -- docker-compose.yml`, senão o `git pull` falha e o script segue sem atualizar nada.
3. Nenhuma variável de ambiente nova.
4. Depois do deploy: conferir no banco `SELECT email, role FROM users;` (os dois em `SUPER_ADMIN`) e fazer logout/login para o token novo.

## 10. Fora do escopo (follow-ups)

- Excluir/desativar usuário (precisa decidir o destino dos artigos do autor).
- Link de redefinição de senha por e-mail e "Esqueci minha senha" na tela de login (Resend, gratuito).
- Ligar o alerta de novo lead ao Resend.
- `set -e` / `git reset` no workflow de deploy dos dois repos.
- Upload de avatar (hoje é URL https, como a capa de artigo).

## Adendo (2026-12-02): foto dos usuários

- **Back:** upload da foto em `POST /users`, `PATCH /users/:id` e `PATCH /users/me` (multipart, campo `avatar`; JSON continua aceito), remoção com `removeAvatar: true`. Recorte quadrado 256×256 WebP sem EXIF, limite 2 MB, SVG recusado. Storage generalizado em `src/common/uploads/` (logos de parceiros e fotos usam o mesmo código). Coluna nova `users.avatar_key` (migration `20261203000200_user_avatar_key`); `avatarUrl` é montada a partir de `PUBLIC_API_URL`, inclusive em `author.avatarUrl` dos artigos. A foto antiga é apagada depois do commit; a nova é apagada se o banco falhar.
- **Front:** o campo de URL do avatar virou upload com preview e "Remover foto". `UserAvatar` foi para `components/atoms` (foto redonda com `next/image` de tamanho fixo, ou iniciais) e `ArticleAuthor` mostra foto + nome no card da lista (`/artigos`), no carrossel da home e na página do artigo.
- **Perfil próprio:** não existe tela de perfil no front; o back já aceita a própria foto em `PATCH /users/me`, e ADMIN/SUPER_ADMIN trocam a própria foto pelo painel de usuários (editando a si mesmos). EDITOR não tem onde trocar a dele pela interface.
