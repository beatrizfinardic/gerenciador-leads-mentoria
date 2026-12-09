-- Arquivos da aba Tráfego (relatório do Gerenciador e planilha do formulário),
-- guardados no sistema para toda a equipe ver o painel.
-- Rode no SQL Editor do Supabase.

create table if not exists public.trafego_arquivos (
  id text primary key,
  nome text,
  texto text,
  updated_at timestamptz not null default now()
);

alter table public.trafego_arquivos enable row level security;

drop policy if exists "equipe trafego_arquivos" on public.trafego_arquivos;
create policy "equipe trafego_arquivos" on public.trafego_arquivos
  for all to authenticated
  using (public.equipe_autorizada())
  with check (public.equipe_autorizada());

revoke all on public.trafego_arquivos from anon;
grant select, insert, update, delete on public.trafego_arquivos to authenticated;
