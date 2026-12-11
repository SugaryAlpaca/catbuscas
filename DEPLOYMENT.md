# Implantação segura

Este guia não escolhe um provedor nem presume credenciais. A implantação só pode ser concluída depois que domínio, hospedagem, PostgreSQL e serviço de e-mail estiverem provisionados.

## 1. Ambiente

- Node.js 22 LTS (ou versão suportada pelo Next.js 16).
- PostgreSQL 14+ com backups automáticos e acesso de rede restrito.
- HTTPS obrigatório.
- Proxy reverso/edge confiável que remova cabeçalhos de IP enviados pelo cliente e defina `x-real-ip` ou `x-forwarded-for` corretamente.
- E-mail transacional com domínio verificado no Resend.

## 2. Variáveis obrigatórias

Configure no gerenciador de segredos do provedor, nunca no repositório:

- `DATABASE_URL`: conexão PostgreSQL de produção.
- `AUTH_SECRET`: segredo aleatório forte com pelo menos 32 caracteres. Gere um segredo exclusivo para produção.
- `APP_URL`: URL canônica pública com HTTPS, sem caminho adicional.
- `RESEND_API_KEY`: chave privada do Resend.
- `EMAIL_FROM`: remetente em domínio verificado.
- `NEXT_PUBLIC_APP_NAME`: nome público da aplicação.
- `RETENTION_AUDIT_DAYS`: prazo aprovado para auditoria (padrão técnico 180 dias; validar com a política real).
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: usar somente na criação inicial do administrador. Remover a senha do ambiente após o seed.

## 3. Banco de dados

1. Criar o banco PostgreSQL e restringir o acesso à aplicação.
2. Fazer backup antes de cada mudança de schema.
3. Executar `npm ci`.
4. Executar `npm run db:deploy` para aplicar migrations.
5. Na primeira instalação, configurar as variáveis do administrador e executar `npm run db:seed`.
6. Confirmar que o administrador consegue entrar e que a conta está marcada com e-mail confirmado.

Não execute `prisma migrate dev` em produção.

## 4. Proxy e limites de requisição

O rate limit da aplicação depende do IP do cliente. O servidor Node não pode ser acessível diretamente pela internet com cabeçalhos encaminhados controlados pelo visitante. O proxy deve sobrescrever `x-real-ip` ou normalizar `x-forwarded-for`. Ative também limites na borda para login, cadastro e endpoints de recuperação.

## 5. E-mail

Verifique o domínio remetente no Resend e configure SPF/DKIM conforme as instruções do provedor. Teste:
- confirmação de cadastro;
- reenvio de confirmação;
- recuperação de senha;
- links expirados e já utilizados;
- entrega em caixas de diferentes provedores.

Não abra cadastro público se o envio de e-mail não estiver funcionando.

## 6. Verificações pós-deploy

- Abrir página inicial e aviso de privacidade sem autenticação.
- Confirmar que páginas internas redirecionam visitantes não autenticados.
- Confirmar que usuário não verificado não pode ser aprovado nem entrar.
- Confirmar que usuário suspenso perde todas as sessões.
- Testar headers CSP, HSTS, X-Frame-Options, nosniff e Referrer-Policy no domínio final.
- Verificar que fontes e recursos legítimos não são bloqueados pela CSP.
- Confirmar que logs não contêm tokens, senhas ou IPs brutos.
- Testar restauração de backup.
- Monitorar falhas de e-mail, banco e autenticação.

## 7. Rotina de retenção

Agende `npm run db:cleanup` diariamente ou semanalmente, usando as variáveis de produção. O script remove sessões expiradas, tokens expirados/consumidos, buckets de rate limit expirados e logs de auditoria anteriores a `RETENTION_AUDIT_DAYS`. Defina e aprove esse prazo com base nas finalidades, obrigações e política de privacidade. O script não apaga automaticamente contas de usuários.

## 8. Bloqueios antes da abertura pública

- Identificar no aviso de privacidade o controlador, contato de privacidade/encarregado quando aplicável, finalidades, bases legais, fornecedores e prazos reais.
- Validar contratos e configurações de hospedagem, banco e e-mail.
- Revisar legalmente cada módulo e fonte antes de conectar dados.
- Executar teste de segurança independente e revisar permissões de administrador.
