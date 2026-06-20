-- ============================================================
-- Comanda Fácil — Schema do banco (Supabase / PostgreSQL)
-- Cobre Fase 3 (nuvem + tempo real) e Fase 4 (micro-SaaS).
--
-- Como usar: no painel do Supabase, abra "SQL Editor", cole TODO
-- este arquivo e execute. Ele cria as tabelas, a segurança (RLS)
-- e os gatilhos necessários.
-- ============================================================

-- ---------- Extensões ----------
create extension if not exists "pgcrypto";

-- ============================================================
-- FASE 4: multi-estabelecimento
-- Cada restaurante é um "inquilino" isolado. Um usuário pertence
-- a um restaurante com um papel (atendente, cozinha, caixa).
-- ============================================================

create table if not exists restaurantes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  -- assinatura (Fase 4)
  plano text not null default 'gratis',          -- 'gratis' | 'pro'
  assinatura_status text not null default 'ativa',-- 'ativa' | 'vencida' | 'cancelada'
  assinatura_expira_em timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text,
  criado_em timestamptz not null default now()
);

-- Vínculo usuário ↔ restaurante ↔ papel.
create table if not exists membros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  restaurante_id uuid not null references restaurantes(id) on delete cascade,
  papel text not null default 'atendente',        -- 'atendente' | 'cozinha' | 'caixa'
  criado_em timestamptz not null default now(),
  unique (user_id, restaurante_id)
);

-- ============================================================
-- FASE 3: dados operacionais (espelham o modelo local)
-- ============================================================

create table if not exists produtos (
  id uuid primary key default gen_random_uuid(),
  restaurante_id uuid not null references restaurantes(id) on delete cascade,
  nome text not null,
  categoria text not null,
  preco numeric(10,2) not null default 0,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists mesas (
  id uuid primary key default gen_random_uuid(),
  restaurante_id uuid not null references restaurantes(id) on delete cascade,
  nome text not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  restaurante_id uuid not null references restaurantes(id) on delete cascade,
  mesa_id uuid,
  mesa_nome text not null,
  status text not null default 'recebido',         -- recebido|em_preparo|pronto|fechado
  itens jsonb not null default '[]'::jsonb,         -- itens embutidos (snapshot de preço)
  desconto numeric(10,2) not null default 0,
  pagamento text,
  criado_em timestamptz not null default now(),
  fechado_em timestamptz
);

create index if not exists idx_produtos_rest on produtos(restaurante_id);
create index if not exists idx_mesas_rest on mesas(restaurante_id);
create index if not exists idx_pedidos_rest on pedidos(restaurante_id);
create index if not exists idx_pedidos_status on pedidos(restaurante_id, status);

-- ============================================================
-- Função auxiliar: a quais restaurantes o usuário atual pertence
-- ============================================================
create or replace function meus_restaurantes()
returns setof uuid
language sql
security definer
set search_path = public
as $$
  select restaurante_id from membros where user_id = auth.uid();
$$;

-- Papel do usuário num restaurante (para regras finas).
create or replace function meu_papel(rid uuid)
returns text
language sql
security definer
set search_path = public
as $$
  select papel from membros where user_id = auth.uid() and restaurante_id = rid limit 1;
$$;

-- ============================================================
-- SEGURANÇA (RLS) — cada um só enxerga o próprio restaurante
-- ============================================================
alter table restaurantes enable row level security;
alter table membros enable row level security;
alter table produtos enable row level security;
alter table mesas enable row level security;
alter table pedidos enable row level security;

-- Restaurantes: vejo os que sou membro.
drop policy if exists rest_select on restaurantes;
create policy rest_select on restaurantes
  for select using (id in (select meus_restaurantes()));

-- Membros: vejo os vínculos dos meus restaurantes.
drop policy if exists membros_select on membros;
create policy membros_select on membros
  for select using (restaurante_id in (select meus_restaurantes()) or user_id = auth.uid());

-- Produtos / Mesas / Pedidos: leitura e escrita só dentro dos meus restaurantes.
drop policy if exists produtos_all on produtos;
create policy produtos_all on produtos
  for all using (restaurante_id in (select meus_restaurantes()))
  with check (restaurante_id in (select meus_restaurantes()));

drop policy if exists mesas_all on mesas;
create policy mesas_all on mesas
  for all using (restaurante_id in (select meus_restaurantes()))
  with check (restaurante_id in (select meus_restaurantes()));

drop policy if exists pedidos_all on pedidos;
create policy pedidos_all on pedidos
  for all using (restaurante_id in (select meus_restaurantes()))
  with check (restaurante_id in (select meus_restaurantes()));

-- Regra fina opcional (Fase 4): só o caixa fecha conta no banco.
-- Descomente para impor no servidor além do front:
-- drop policy if exists pedidos_fechar on pedidos;
-- create policy pedidos_fechar on pedidos
--   for update using (
--     restaurante_id in (select meus_restaurantes())
--     and (status <> 'fechado' or meu_papel(restaurante_id) = 'caixa')
--   );

-- ============================================================
-- Tempo real: habilita replicação na tabela de pedidos
-- ============================================================
alter publication supabase_realtime add table pedidos;

-- ============================================================
-- Onboarding: ao criar um restaurante, o criador vira "caixa".
-- ============================================================
create or replace function criar_restaurante(nome_restaurante text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  novo_id uuid;
begin
  insert into restaurantes (nome) values (nome_restaurante) returning id into novo_id;
  insert into membros (user_id, restaurante_id, papel) values (auth.uid(), novo_id, 'caixa');
  return novo_id;
end;
$$;

-- ============================================================
-- Dados de exemplo para um restaurante (chame após criar um).
-- select seed_restaurante('<id-do-restaurante>');
-- ============================================================
create or replace function seed_restaurante(rid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into produtos (restaurante_id, nome, categoria, preco) values
    (rid,'X-Salada','Lanches',22.0),
    (rid,'X-Bacon','Lanches',26.5),
    (rid,'Porção de Fritas','Porções',28.0),
    (rid,'Filé com Fritas','Pratos',49.9),
    (rid,'Refrigerante Lata','Bebidas',7.0),
    (rid,'Suco Natural','Bebidas',10.0),
    (rid,'Pudim','Sobremesas',9.0);
  insert into mesas (restaurante_id, nome) values
    (rid,'Mesa 1'),(rid,'Mesa 2'),(rid,'Mesa 3'),(rid,'Balcão'),(rid,'Viagem');
end;
$$;
