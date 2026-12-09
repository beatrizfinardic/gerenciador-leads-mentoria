-- Relatório: reuniões de 3 meses e de 6 meses (renovação) pendentes dos Titulares.
-- Mostra quem está atrasado e quem vence nos próximos 20 dias.
-- Data de entrada = data da venda (ou a data de cadastro, se a venda estiver em branco).
-- Reunião de 6 meses = data de vencimento do contrato (ou entrada + 6 meses, se estiver em branco).

with mentorados as (
  select
    nome,
    whatsapp,
    email,
    coalesce(data_venda, (created_at at time zone 'America/Sao_Paulo')::date) as entrada,
    data_vencimento,
    reuniao_3m_feita,
    reuniao_6m_feita,
    renovou
  from leads
  where status = 'convertido'
    and tipo_mentoria = 'Mentoria Titulares'
),
pendencias as (
  select nome, whatsapp, email, entrada,
         '3 meses' as reuniao,
         (entrada + interval '3 months')::date as data_prevista
  from mentorados
  where reuniao_3m_feita is not true
  union all
  select nome, whatsapp, email, entrada,
         '6 meses (renovação)' as reuniao,
         coalesce(data_vencimento, (entrada + interval '6 months')::date) as data_prevista
  from mentorados
  where reuniao_6m_feita is not true
    and renovou is not true
)
select
  case
    when data_prevista < current_date then 'ATRASADA há ' || (current_date - data_prevista) || ' dias'
    when data_prevista = current_date then 'VENCE HOJE'
    else 'Faltam ' || (data_prevista - current_date) || ' dias'
  end as situacao,
  reuniao,
  nome,
  whatsapp,
  email,
  to_char(entrada, 'DD/MM/YYYY') as data_entrada,
  to_char(data_prevista, 'DD/MM/YYYY') as data_da_reuniao
from pendencias
where data_prevista <= current_date + 20
order by data_prevista, nome;
