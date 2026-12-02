-- Reuniões e links de transcrição/gravação por mentorado.
-- Cada linha é uma reunião (onboarding, 3 meses, 6 meses ou renovação seguinte).
-- Rode no SQL Editor do Supabase.

create table if not exists public.reunioes_links (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  etapa text not null default 'onboarding',
  data date,
  link_transcricao text,
  link_gravacao text,
  created_at timestamptz not null default now()
);

create index if not exists reunioes_links_lead_id_idx on public.reunioes_links (lead_id);

alter table public.reunioes_links enable row level security;

drop policy if exists "equipe reunioes_links" on public.reunioes_links;
create policy "equipe reunioes_links" on public.reunioes_links
  for all to authenticated
  using (public.equipe_autorizada())
  with check (public.equipe_autorizada());

revoke all on public.reunioes_links from anon;
grant select, insert, update, delete on public.reunioes_links to authenticated;

-- Número da reunião (1ª, 2ª... de 3 meses, 6 meses ou onboarding)
alter table public.reunioes_links add column if not exists numero int not null default 1;

-- Reunião de onboarding: check de feita (agendada e data já existiam)
alter table public.leads add column if not exists onboarding_reuniao_feita boolean default false;
