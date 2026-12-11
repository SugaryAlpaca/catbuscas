# Catbuscas

Plataforma de pesquisa em fontes abertas e autorizadas, com identidade visual própria e **acesso restrito mediante aprovação administrativa**.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · CSS próprio · PostgreSQL · Prisma 7 · Lucide React · Zod

## Documentação
- [Implantação e operação em produção](DEPLOYMENT.md)

## Requisitos
- Node.js 20.9+ e npm
- PostgreSQL 14+ (ou Docker, usando o `docker-compose.yml` incluído)

## Executar localmente
```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:deploy
npm run db:seed
npm run dev
```
Gere um segredo com `openssl rand -base64 48` e coloque em `AUTH_SECRET`.

## E-mail transacional
A confirmação de e-mail e a recuperação de senha usam a API do Resend. Configure `APP_URL` com a URL pública HTTPS, `RESEND_API_KEY` e `EMAIL_FROM` com um domínio verificado no Resend. Sem essas variáveis, o envio não funciona e a aplicação não deve ser publicada como cadastro aberto.

## Segurança da conta
- Novos cadastros precisam confirmar o e-mail antes de serem aprovados.
- Links de confirmação expiram em 24 horas e links de recuperação em 30 minutos; ambos são de uso único.
- A troca e recuperação de senha encerram todas as sessões existentes.
- A política em `/privacidade` é um modelo inicial: preencher controlador, contato, bases legais, fornecedores e prazos reais antes de produção.

## Scripts
| Comando | O que faz |
|---|---|
| `npm run dev` / `build` / `start` | Next.js (o `build` roda `prisma generate` antes) |
| `npm run lint` / `typecheck` / `test` | ESLint / TypeScript / testes automatizados |
| `npm run db:migrate` | Cria/aplica migrações em desenvolvimento |
| `npm run db:deploy` | Aplica migrações existentes |
| `npm run db:seed` | Cria/promove o administrador inicial |
| `npm run db:studio` | Prisma Studio |
| `npm run db:cleanup` | Remove sessões/tokens/buckets expirados e auditoria fora do prazo |

## Módulos disponíveis
- **Empresas:** consulta de cadastro de pessoa jurídica por CNPJ via BrasilAPI, com exibição minimizada de dados empresariais e exportação JSON dos campos exibidos.
- **OSINT:** consulta RDAP de domínios, eventos técnicos, status e servidores DNS, além de atalhos para buscadores públicos.
- **Validações:** verificações locais de CNPJ numérico e alfanumérico, e-mail, URL e CEP.
- **Relatórios:** editor estruturado com resumo, resultados, fontes, limitações e exportação Markdown.

O validador de CNPJ segue o formato alfanumérico de 14 posições (12 caracteres alfanuméricos e 2 dígitos verificadores), conforme a documentação da Receita Federal. Os CNPJs numéricos antigos continuam aceitos. Consulte [a documentação oficial do CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico).\n\nAs consultas externas dependem da disponibilidade e dos termos dos provedores. Não há pesquisa de pessoas, dados vazados, varredura ou exploração de sistemas.

## Rotas
| Rota | Acesso | Descrição |
|---|---|---|
| `/` | público | Página inicial |
| `/solicitar-acesso` | público | Solicitação de cadastro (`PENDING`) |
| `/login` | público | Login |\n| `/esqueci-senha` | público | Solicitar recuperação de senha |\n| `/redefinir-senha` | público | Definir nova senha com token válido |\n| `/verificar-email` | público | Confirmar ou reenviar confirmação de e-mail |\n| `/conta` | conta autenticada | Alterar senha e gerenciar a conta |
| `/dashboard` | conta `APPROVED` | Painel com quatro módulos |
| `/admin` | `ADMIN` | Aprovação e gestão de contas |

## Segurança implementada
- **Cadastro restrito:** só um administrador aprova solicitações.
- **Senhas:** `scrypt` com salt aleatório; mínimo de 12 caracteres.
- **Sessões:** token aleatório em cookie `httpOnly`, `SameSite=Lax` e `Secure` em produção; banco guarda apenas HMAC do token.
- **Autorização no servidor:** `requireUser()` / `requireAdmin()` e verificação independente em cada Server Action administrativa. O proxy é apenas uma camada otimista.
- **Anti-enumeração:** mensagens não revelam se um e-mail está cadastrado.
- **Rate limit:** por IP e persistido no PostgreSQL, com chave HMAC (IP bruto não é salvo): login até 10 tentativas/15 min; solicitação de acesso até 5/h. Não bloqueia por e-mail, evitando bloqueio direcionado de conta.
- **CSP:** nonce aleatório por resposta, com política de scripts restrita. Fontes Google estão explicitamente permitidas porque o CSS as importa.
- **Cabeçalhos:** HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy.
- **Auditoria:** eventos de autenticação e decisões administrativas.

## Observações de implantação
- A aplicação deve ficar atrás de um proxy reverso confiável que sobrescreva `x-real-ip` ou acrescente o IP real ao fim de `x-forwarded-for`. Não exponha o servidor Node diretamente à internet aceitando esses cabeçalhos do cliente.
- Configure também rate limiting na borda/host. O limite da aplicação é uma segunda camada, não substitui controles da infraestrutura.
- A CSP com nonce torna a renderização dinâmica. Teste a política no domínio real, especialmente qualquer integração externa futura.
- Limpe periodicamente sessões expiradas com `DELETE FROM "Session" WHERE "expiresAt" < NOW();`. Buckets expirados de rate limit são removidos durante as verificações de autenticação.

## Ainda pendente
Revisão jurídica da política de privacidade, definição dos prazos e canal de direitos dos titulares, rotina operacional de retenção e revisão de produção. Nenhum módulo de consulta deve ser conectado antes de documentar finalidade, fonte autorizada e base legal.

## Dados e privacidade
Aplicar minimização de dados, controle de acesso, retenção limitada, segurança e transparência conforme a LGPD. Não integrar bases vazadas nem fontes sem autorização; cada conector deve documentar finalidade e base legal.
