-- Correção única das maiúsculas nos dados já existentes (executar no SQL Editor do Supabase).
-- Aplica as mesmas regras da aplicação: só altera palavras escritas todas em minúsculas.
--   Nomes, moradas e localidades: "joão silva" passa a "João Silva" (de, da, do, e... ficam em minúscula).
--   Descrições dos itens e notas: a primeira letra de cada frase passa a maiúscula.
-- Antes de alterar, guarda uma cópia das linhas no esquema "backup_capitalizacao" (não exposto pela API).
-- Este script não faz parte do schema.sql: é para correr uma vez.

create or replace function pg_temp.proper_name(value text)
returns text
language plpgsql
as $$
declare
  result text := '';
  part text;
begin
  if value is null then
    return null;
  end if;

  for part in
    select m[1] from regexp_matches(regexp_replace(value, '[ \t]+', ' ', 'g'), '([^\s-]+|[\s-]+)', 'g') as m
  loop
    if part ~ '^[\s-]' or part <> lower(part) or part !~ '[[:alpha:]]' then
      result := result || part;
    elsif result <> '' and part in ('de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'na', 'no', 'nas', 'nos') then
      result := result || part;
    else
      result := result || upper(left(part, 1)) || substr(part, 2);
    end if;
  end loop;

  return result;
end;
$$;

create or replace function pg_temp.sentence_case(value text)
returns text
language plpgsql
as $$
declare
  result text := '';
  part text;
  at_start boolean := true;
begin
  if value is null then
    return null;
  end if;

  for part in
    select m[1] from regexp_matches(regexp_replace(value, '[ \t]+', ' ', 'g'), '(\S+|\s+)', 'g') as m
  loop
    if part ~ '^\s' then
      if part ~ E'\n' then
        at_start := true;
      end if;
      result := result || part;
    else
      if at_start and left(part, 1) ~ '[[:lower:]]' and part = lower(part) then
        part := upper(left(part, 1)) || substr(part, 2);
      end if;
      at_start := part ~ '[.!?]$';
      result := result || part;
    end if;
  end loop;

  return result;
end;
$$;

create or replace function pg_temp.items_sentence_case(items jsonb)
returns jsonb
language sql
as $$
  select coalesce(jsonb_agg(
    case
      when jsonb_typeof(element) = 'object' and jsonb_typeof(element -> 'description') = 'string'
        then jsonb_set(element, '{description}', to_jsonb(pg_temp.sentence_case(element ->> 'description')))
      else element
    end
    order by position
  ), items)
  from jsonb_array_elements(items) with ordinality as t(element, position)
$$;

-- 1. Pré-visualização (opcional): corra só este bloco para ver o que vai mudar.
--
-- select 'clientes' as tabela, name as antes, pg_temp.proper_name(name) as depois
--   from public.clientes where name is distinct from pg_temp.proper_name(name)
-- union all
-- select 'orcamentos', client_name, pg_temp.proper_name(client_name)
--   from public.orcamentos where client_name is distinct from pg_temp.proper_name(client_name)
-- union all
-- select 'notas', notes, pg_temp.sentence_case(notes)
--   from public.orcamentos where notes is distinct from pg_temp.sentence_case(notes);

-- 2. Cópia de segurança e alteração

begin;

create schema if not exists backup_capitalizacao;
create table if not exists backup_capitalizacao.clientes as select * from public.clientes;
create table if not exists backup_capitalizacao.orcamentos as select * from public.orcamentos;
create table if not exists backup_capitalizacao.user_profiles as select * from public.user_profiles;

alter table public.orcamentos disable trigger set_orcamentos_updated_at;

update public.clientes
  set name = pg_temp.proper_name(name),
      address = pg_temp.proper_name(address),
      locality = pg_temp.proper_name(locality)
  where (name, address, locality) is distinct from
    (pg_temp.proper_name(name), pg_temp.proper_name(address), pg_temp.proper_name(locality));

update public.orcamentos
  set client_name = pg_temp.proper_name(client_name),
      client_address = pg_temp.proper_name(client_address),
      client_locality = pg_temp.proper_name(client_locality),
      notes = pg_temp.sentence_case(notes),
      items = pg_temp.items_sentence_case(items)
  where (client_name, client_address, client_locality, notes, items) is distinct from
    (pg_temp.proper_name(client_name), pg_temp.proper_name(client_address), pg_temp.proper_name(client_locality),
     pg_temp.sentence_case(notes), pg_temp.items_sentence_case(items));

alter table public.orcamentos enable trigger set_orcamentos_updated_at;

update public.user_profiles
  set full_name = pg_temp.proper_name(full_name),
      company_name = pg_temp.proper_name(company_name),
      address = pg_temp.proper_name(address)
  where (full_name, company_name, address) is distinct from
    (pg_temp.proper_name(full_name), pg_temp.proper_name(company_name), pg_temp.proper_name(address));

commit;

-- Para repor um valor a partir da cópia, consulte backup_capitalizacao.<tabela>.
-- Quando estiver satisfeito, apague a cópia: drop schema backup_capitalizacao cascade;
