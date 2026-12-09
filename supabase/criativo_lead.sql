-- Criativo de origem do lead (quando a origem é Formulário).
-- Rode no SQL Editor do Supabase antes de usar o campo.
alter table public.leads add column if not exists criativo text;
