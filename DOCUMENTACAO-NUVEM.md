# ☁️ Comanda Fácil — Guia da Nuvem (Fases 3 e 4)

Este guia ativa a **sincronização em nuvem** (Fase 3) e o **micro-SaaS com
assinatura** (Fase 4). Enquanto você não fizer nada disto, o app continua
funcionando no **modo local** (localStorage) das Fases 1 e 2 — nada quebra.

> **Como o app decide o modo:** ele lê o arquivo `.env`. Se as variáveis do
> Supabase estiverem preenchidas, entra em modo nuvem (login por e-mail,
> dados sincronizados, tempo real). Se não, fica local. Essa lógica está em
> `src/config.js`.

---

## Visão geral da arquitetura

```
        ┌──────────────────────────┐
        │   App React (o mesmo)    │
        │  telas / regras / UI     │
        └───────────┬──────────────┘
                    │  escolhe o modo em src/config.js
        ┌───────────┴───────────┐
        ▼                       ▼
  MODO LOCAL              MODO NUVEM
  storage.js             repositorioNuvem.js  ─►  Supabase (Postgres + RLS)
  auth.js (PIN)          authNuvem.js         ─►  Supabase Auth (e-mail/senha)
                         tempo real           ◄─  Realtime (pedidos)
                         cobranca.js          ─►  Edge Functions ─► Stripe
```

A chave do desenho: **as telas nunca mudam**. O `useComanda` e o `useAuth`
trocam a fonte de dados por baixo. Migrar de local para nuvem não reescreve a
interface.

---

# Fase 3 — Nuvem (Supabase)

## Passo 1 — Criar o projeto no Supabase

1. Acesse https://supabase.com e crie uma conta (tem plano gratuito).
2. **New project** → dê um nome (ex.: `comanda-facil`), defina uma senha de
   banco e escolha a região mais próxima (ex.: São Paulo).
3. Aguarde ~2 minutos enquanto o banco é provisionado.

## Passo 2 — Criar as tabelas

1. No painel do projeto, abra **SQL Editor** (ícone de banco na lateral).
2. Clique em **New query**, cole **todo** o conteúdo de
   [`supabase/schema.sql`](./supabase/schema.sql) e clique em **Run**.
3. Isso cria as tabelas (`restaurantes`, `membros`, `produtos`, `mesas`,
   `pedidos`), a segurança por linha (RLS), o tempo real e as funções de
   onboarding. Você verá "Success. No rows returned".

## Passo 3 — Pegar as chaves e configurar o `.env`

1. Vá em **Project Settings → API**.
2. Copie **Project URL** e a chave **anon public**.
3. Na raiz do projeto, copie `.env.example` para `.env` e preencha:

   ```env
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...sua-chave-anon
   ```

4. Rode o app: `npm run dev`. Agora ele abre a **tela de login por e-mail**,
   não mais o PIN.

## Passo 4 — Confirmação de e-mail (opcional, recomendado em produção)

Por padrão o Supabase pede confirmação de e-mail no cadastro. Para testar
rápido, você pode desligar em **Authentication → Providers → Email →
"Confirm email" (off)**. Ligue de novo antes de ir para produção.

## Passo 5 — Primeiro uso

1. Na tela de login, clique em **"Não tenho conta — criar"**, cadastre um
   e-mail e senha.
2. Entre. O app pede para **criar seu restaurante** (ex.: "Lanchonete do Zé").
   Ao criar, você vira **caixa** automaticamente e o sistema já popula um
   cardápio e mesas de exemplo.
3. Pronto: comandas agora sincronizam entre aparelhos em tempo real.

## Como funciona o tempo real

Quando o atendente lança um pedido no celular dele, a tela da **Cozinha** em
outro aparelho atualiza sozinha — sem recarregar. Isso usa o Supabase Realtime
na tabela `pedidos` (já habilitado pelo `schema.sql`).

## Convidar a equipe (atendente / cozinha)

Cada pessoa cria a própria conta (e-mail + senha). Para vinculá-la ao seu
restaurante com um papel, insira um registro em `membros`. No **SQL Editor**:

```sql
-- descubra o id do usuário em Authentication → Users (copie o UUID)
-- descubra o id do restaurante: select id, nome from restaurantes;

insert into membros (user_id, restaurante_id, papel)
values ('UUID-DO-USUARIO', 'UUID-DO-RESTAURANTE', 'atendente');
-- papel pode ser: 'atendente', 'cozinha' ou 'caixa'
```

> Na Fase 4 isso vira uma tela de convite no app. Por enquanto, é via SQL —
> rápido e seguro.

---

# Fase 4 — Micro-SaaS (assinatura com Stripe)

Esta fase liga as telas de **plano e assinatura** e a cobrança mensal. O
pagamento roda no servidor (Edge Functions), nunca no navegador — a chave
secreta do Stripe jamais é exposta.

## Passo 1 — Ligar o modo SaaS

No `.env`, mude:

```env
VITE_SAAS=true
```

Isso faz aparecer a aba **Plano** (visível ao caixa) com os planos Grátis e Pro.

## Passo 2 — Conta e produto no Stripe

1. Crie uma conta em https://stripe.com.
2. Em **Catálogo de produtos**, crie um produto "Comanda Fácil Pro" com um
   **preço recorrente mensal** (ex.: R$ 49/mês). Copie o **Price ID**
   (começa com `price_...`).
3. Em **Desenvolvedores → Chaves de API**, copie a **chave secreta**
   (`sk_...`). Comece no modo de teste.

## Passo 3 — Instalar a CLI do Supabase e publicar as funções

```bash
npm install -g supabase
supabase login
supabase link --project-ref SEU-PROJECT-REF   # o ref está na URL do projeto

# publica as três funções
supabase functions deploy criar-checkout
supabase functions deploy portal-cliente
supabase functions deploy webhook-stripe --no-verify-jwt
```

## Passo 4 — Configurar os segredos (no servidor)

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_test_...
supabase secrets set STRIPE_PRICE_PRO=price_...
supabase secrets set APP_URL=https://seu-app.vercel.app
# o webhook secret você pega no passo 5
```

## Passo 5 — Configurar o webhook no Stripe

1. Em **Desenvolvedores → Webhooks → Add endpoint**.
2. URL: `https://SEU-PROJETO.supabase.co/functions/v1/webhook-stripe`
3. Eventos a escutar: `checkout.session.completed`,
   `customer.subscription.updated`, `customer.subscription.deleted`.
4. Copie o **Signing secret** (`whsec_...`) e configure:

   ```bash
   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## Passo 6 — Testar a assinatura

1. No app, como caixa, vá em **Plano → Assinar o Pro**.
2. Você é levado ao checkout do Stripe. No modo de teste, use o cartão
   `4242 4242 4242 4242`, validade futura e qualquer CVC.
3. Ao concluir, o webhook atualiza o restaurante para `plano = 'pro'` no banco,
   e a tela passa a mostrar **"Gerenciar assinatura"**.

## Como a cobrança protege o acesso

- O `criar-checkout` confere no servidor que quem assina é **caixa** do
  restaurante (além da checagem do front).
- O `webhook-stripe` é a **fonte da verdade**: só ele muda o plano no banco,
  com base em eventos assinados pelo Stripe. Ninguém vira Pro sem pagar.
- O `portal-cliente` deixa o caixa cancelar ou trocar o cartão.

---

## Segurança e privacidade na nuvem

- **Isolamento (RLS):** cada restaurante só enxerga os próprios dados. Mesmo se
  alguém adivinhar um id, o banco recusa o acesso — a regra está no `schema.sql`.
- **Senhas:** ficam no Supabase Auth, com hash; o app nunca as armazena.
- **LGPD:** ao guardar dados de equipe (e, no futuro, de clientes) na nuvem,
  defina uma política de privacidade e um responsável pelos dados. Os dados
  ficam na região do projeto Supabase que você escolher.
- **Chaves:** a `anon key` no `.env` é pública por design (protegida pelo RLS).
  As chaves do Stripe e a `service_role` **nunca** vão para o front — só para
  os segredos das Edge Functions.
- **Antes de produção:** ligue a confirmação de e-mail, troque o Stripe para o
  modo ao vivo (chaves `sk_live_`), e configure backups (o Supabase já faz
  backups automáticos no plano pago).

## Voltar ao modo local

Apague ou esvazie o `.env` (ou use `VITE_FORCAR_LOCAL=true`) e o app volta a
rodar 100% offline com PIN, como nas Fases 1 e 2. Útil para demonstração.

---

## Resumo dos arquivos desta fase

| Arquivo | Papel |
|---|---|
| `src/config.js` | Decide modo local × nuvem |
| `src/services/cloud/supabaseClient.js` | Conexão com o Supabase |
| `src/services/cloud/repositorioNuvem.js` | Dados na nuvem + tempo real |
| `src/services/cloud/authNuvem.js` | Login real e restaurantes |
| `src/services/cloud/cobranca.js` | Chama o checkout/portal Stripe |
| `src/pages/LoginNuvem.jsx` | Tela de e-mail/senha |
| `src/pages/EscolherRestaurante.jsx` | Selecionar/criar restaurante |
| `src/pages/Assinatura.jsx` | Planos e assinatura |
| `supabase/schema.sql` | Banco, RLS, tempo real, onboarding |
| `supabase/functions/*` | Stripe no servidor (checkout, webhook, portal) |
| `.env.example` | Modelo das variáveis |
