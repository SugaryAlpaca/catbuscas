# PROJECT_NAME — Fase 1

Fundação de uma plataforma web com identidade dark e **acesso restrito com aprovação administrativa**.
`PROJECT_NAME` é um nome provisório (troque via `NEXT_PUBLIC_APP_NAME`).

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · CSS próprio · PostgreSQL · Prisma 7 · Lucide React · Zod

## Requisitos
- Node.js 20.9+ e npm
- PostgreSQL 14+ (ou Docker, usando o `docker-compose.yml` incluído)

## Executar localmente
```bash
npm install                    # instala e gera o cliente Prisma
cp .env.example .env           # edite AUTH_SECRET e SEED_ADMIN_*
docker compose up -d           # PostgreSQL local (opcional)
npm run db:deploy              # aplica as migrações em prisma/migrations
npm run db:seed                # cria o administrador inicial (SEED_ADMIN_*)
npm run dev                    # http://localhost:3000
```
Gere um segredo com `openssl rand -base64 48` e coloque em `AUTH_SECRET`.

> Se o `db:deploy`/`prisma migrate dev` acusar divergência (*drift*) entre o schema e a migração inicial, rode `npx prisma migrate dev --name init` em um banco vazio e commite o resultado. Veja "Pendências".

## Scripts
| Comando | O que faz |
|---|---|
| `npm run dev` / `build` / `start` | Next.js (o `build` roda `prisma generate` antes) |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm run db:migrate` | Cria/aplica migrações em desenvolvimento |
| `npm run db:deploy` | Aplica migrações existentes (produção/CI) |
| `npm run db:seed` | Cria/promove o administrador inicial |
| `npm run db:studio` | Prisma Studio |

## Rotas
| Rota | Acesso | Descrição |
|---|---|---|
| `/` | público | Página inicial |
| `/solicitar-acesso` | público | Solicitação de cadastro (cria usuário `PENDING`) |
| `/login` | público | Login real |
| `/dashboard` | conta `APPROVED` | Painel (módulos ainda **não implementados**) |
| `/admin` | `ADMIN` | Aprovar/rejeitar solicitações, suspender/reativar usuários |

## Como a autenticação funciona
- **Cadastro restrito:** a solicitação cria um usuário `PENDING`; só um `ADMIN` o torna `APPROVED`.
- **Senhas:** `scrypt` (Node `crypto`) com salt aleatório; mínimo de 12 caracteres.
- **Sessões:** token aleatório de 256 bits em cookie `httpOnly`, `SameSite=Lax` e `Secure` (`__Host-` em produção). No banco fica apenas o HMAC-SHA256 do token (chave `AUTH_SECRET`). Expira em 7 dias e é revogada no logout/suspensão.
- **Proteção no servidor:** `requireUser()` / `requireAdmin()` (`src/lib/session.ts`) consultam o banco a cada requisição e exigem conta `APPROVED`. O `src/proxy.ts` é só um redirecionamento otimista — **não é a barreira de segurança**. Toda *server action* administrativa revalida o papel `ADMIN`.
- **Sem enumeração de contas:** mensagem genérica no login e resposta idêntica ao solicitar acesso com e-mail já cadastrado.
- **Auditoria:** login, logout, solicitações e decisões administrativas vão para `AuditLog`.
- **Cabeçalhos de segurança** em `next.config.ts` (HSTS, X-Frame-Options, nosniff, etc.).

## Estrutura
```
prisma/            schema, migrações e seed
src/proxy.ts       redirecionamento otimista de rotas privadas
src/lib/           db, sessão, senha, validação, auditoria
src/app/           páginas e server actions (actions/auth.ts, actions/admin.ts)
src/components/    marca, cabeçalho, formulários
```

## Pendências para a próxima fase
Ver o relatório de entrega da Fase 1. Resumo: rate limiting/bloqueio de força bruta, CSP, recuperação/troca de senha, limpeza periódica de sessões expiradas, testes automatizados, política de privacidade/retenção (LGPD) e os módulos de consulta propriamente ditos.

## Dados e privacidade
Aplicar minimização de dados, controle de acesso, retenção limitada, segurança e transparência conforme a LGPD. Não integrar bases vazadas nem fontes sem autorização; cada conector deve documentar finalidade e base legal.
