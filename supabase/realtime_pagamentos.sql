-- Permite que as tabelas de pagamento, renovações e reuniões avisem a tela de todos ao mudar.
-- Rode no SQL Editor do Supabase. Se aparecer "already member", pode ignorar essa linha.
alter publication supabase_realtime add table public.parcelas_pagas;
alter publication supabase_realtime add table public.renovacoes;
alter publication supabase_realtime add table public.reunioes_links;
