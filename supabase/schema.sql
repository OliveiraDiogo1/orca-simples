-- Esquema da base de dados do EstiMates (Supabase / PostgreSQL).
-- Executar no SQL Editor do Supabase. O script pode ser repetido sem efeitos duplicados.

-- Tabelas

create table if not exists public.user_profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  company_name text,
  email text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  postal_code text,
  locality text,
  created_at timestamptz not null default now()
);

create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  client_name text not null,
  client_email text,
  client_phone text,
  client_address text,
  client_postal_code text,
  client_locality text,
  items jsonb not null,
  notes text,
  total numeric(10, 2) not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bases de dados criadas com uma versão anterior do esquema

alter table public.orcamentos add column if not exists client_address text;
alter table public.orcamentos add column if not exists client_postal_code text;
alter table public.orcamentos add column if not exists client_locality text;

alter table public.orcamentos drop constraint if exists orcamentos_status_check;
alter table public.orcamentos
  add constraint orcamentos_status_check check (status in ('pending', 'approved', 'rejected', 'completed'));

-- Campos usados pela interface (também para bases de dados já existentes)

alter table public.user_profiles add column if not exists nif text;
alter table public.user_profiles add column if not exists phone text;
alter table public.user_profiles add column if not exists address text;

alter table public.clientes add column if not exists nif text;
alter table public.clientes add column if not exists is_company boolean not null default false;

alter table public.orcamentos add column if not exists client_id uuid references public.clientes (id) on delete set null;
alter table public.orcamentos add column if not exists number integer;
alter table public.orcamentos add column if not exists issued_at date;
alter table public.orcamentos add column if not exists validity_days integer not null default 30;
alter table public.orcamentos add column if not exists decided_at timestamptz;

-- Preenchimento dos orçamentos existentes

update public.orcamentos set issued_at = created_at::date where issued_at is null;
alter table public.orcamentos alter column issued_at set default current_date;
alter table public.orcamentos alter column issued_at set not null;

update public.orcamentos o
  set client_id = c.id
  from public.clientes c
  where o.client_id is null
    and c.user_id = o.user_id
    and lower(trim(c.name)) = lower(trim(o.client_name));

update public.orcamentos o
  set number = n.sequence + coalesce(m.max_number, 0)
  from (
    select id, user_id, row_number() over (partition by user_id order by created_at, id) as sequence
    from public.orcamentos
    where number is null
  ) n
  left join (
    select user_id, max(number) as max_number from public.orcamentos group by user_id
  ) m on m.user_id = n.user_id
  where o.id = n.id;

update public.orcamentos set decided_at = updated_at where decided_at is null and status <> 'pending';

-- Índices

create index if not exists idx_clientes_user_id on public.clientes (user_id);
create index if not exists idx_orcamentos_user_id_created_at on public.orcamentos (user_id, created_at desc);
create index if not exists idx_orcamentos_client_id on public.orcamentos (client_id);
create unique index if not exists idx_orcamentos_user_number on public.orcamentos (user_id, number);

-- Atualização automática de updated_at

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- Número sequencial por utilizador e data de decisão, mantidos pela base de dados

create or replace function public.assign_orcamento_number()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.number is null then
    perform pg_advisory_xact_lock(hashtext(new.user_id::text));
    select coalesce(max(number), 0) + 1 into new.number
      from public.orcamentos
      where user_id = new.user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists assign_orcamento_number on public.orcamentos;
create trigger assign_orcamento_number
  before insert on public.orcamentos
  for each row execute function public.assign_orcamento_number();

create or replace function public.set_decided_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.decided_at = case when new.status = 'pending' then null else now() end;
  end if;
  return new;
end;
$$;

drop trigger if exists set_orcamentos_decided_at on public.orcamentos;
create trigger set_orcamentos_decided_at
  before update on public.orcamentos
  for each row execute function public.set_decided_at();

drop trigger if exists set_orcamentos_updated_at on public.orcamentos;
create trigger set_orcamentos_updated_at
  before update on public.orcamentos
  for each row execute function public.set_updated_at();

-- Row Level Security: cada utilizador só acede aos seus dados

alter table public.user_profiles enable row level security;
alter table public.clientes enable row level security;
alter table public.orcamentos enable row level security;

drop policy if exists "Perfil: ler o próprio" on public.user_profiles;
create policy "Perfil: ler o próprio" on public.user_profiles
  for select using ((select auth.uid()) = id);

drop policy if exists "Perfil: criar o próprio" on public.user_profiles;
create policy "Perfil: criar o próprio" on public.user_profiles
  for insert with check ((select auth.uid()) = id);

drop policy if exists "Perfil: atualizar o próprio" on public.user_profiles;
create policy "Perfil: atualizar o próprio" on public.user_profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Clientes: acesso do dono" on public.clientes;
create policy "Clientes: acesso do dono" on public.clientes
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Orçamentos: acesso do dono" on public.orcamentos;
create policy "Orçamentos: acesso do dono" on public.orcamentos
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Armazenamento dos logótipos (ficheiros logos/<id-do-utilizador>-logo.<extensão>)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('company-logos', 'company-logos', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Logótipos: ler o próprio" on storage.objects;
create policy "Logótipos: ler o próprio" on storage.objects
  for select using (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = 'logos'
    and storage.filename(name) like (select auth.uid())::text || '-logo.%'
  );

drop policy if exists "Logótipos: enviar o próprio" on storage.objects;
create policy "Logótipos: enviar o próprio" on storage.objects
  for insert with check (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = 'logos'
    and storage.filename(name) like (select auth.uid())::text || '-logo.%'
  );

drop policy if exists "Logótipos: substituir o próprio" on storage.objects;
create policy "Logótipos: substituir o próprio" on storage.objects
  for update using (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = 'logos'
    and storage.filename(name) like (select auth.uid())::text || '-logo.%'
  );

drop policy if exists "Logótipos: apagar o próprio" on storage.objects;
create policy "Logótipos: apagar o próprio" on storage.objects
  for delete using (
    bucket_id = 'company-logos'
    and (storage.foldername(name))[1] = 'logos'
    and storage.filename(name) like (select auth.uid())::text || '-logo.%'
  );
