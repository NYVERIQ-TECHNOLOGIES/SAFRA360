-- SAFRA360 - Fase 1: Fundação (multi-tenant, auth, núcleo)
-- Executar no Supabase SQL Editor ou via CLI de migrations.

create extension if not exists pgcrypto;

-- =========================
-- ENUMS
-- =========================
do $$ begin create type public.org_status as enum ('ativa','suspensa','pendente'); exception when duplicate_object then null; end $$;
do $$ begin create type public.member_status as enum ('ativo','convidado','suspenso'); exception when duplicate_object then null; end $$;
do $$ begin create type public.org_role as enum ('platform_admin','org_admin','gestor','agricultor','comprador','operador_logistico'); exception when duplicate_object then null; end $$;
do $$ begin create type public.invitation_status as enum ('pendente','aceito','expirado','cancelado'); exception when duplicate_object then null; end $$;

-- =========================
-- UTIL
-- =========================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

-- =========================
-- NÚCLEO
-- =========================
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  razao_social text not null,
  nome_fantasia text not null,
  cnpj text unique,
  email text,
  telefone text,
  endereco text,
  municipio text,
  estado text default 'AL',
  cep text,
  responsavel_nome text,
  logo_url text,
  data_fundacao date,
  status public.org_status not null default 'pendente',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_organizations_updated_at before update on public.organizations
for each row execute function public.set_updated_at();

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  municipality text,
  is_platform_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_user_profiles_updated_at before update on public.user_profiles
for each row execute function public.set_updated_at();

-- cria perfil automaticamente ao registrar usuário
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null,
  status public.member_status not null default 'ativo',
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index if not exists idx_org_members_org on public.organization_members(organization_id);
create index if not exists idx_org_members_user on public.organization_members(user_id);
create trigger trg_org_members_updated_at before update on public.organization_members
for each row execute function public.set_updated_at();

create table if not exists public.organization_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  timezone text not null default 'America/Maceio',
  currency text not null default 'BRL',
  locale text not null default 'pt-BR',
  allow_data_sharing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_org_settings_updated_at before update on public.organization_settings
for each row execute function public.set_updated_at();

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  role public.org_role not null default 'agricultor',
  status public.invitation_status not null default 'pendente',
  token uuid not null default gen_random_uuid(),
  invited_by uuid references auth.users(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_invitations_org on public.invitations(organization_id);
create index if not exists idx_invitations_email on public.invitations(email);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  table_name text not null,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_hint text,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_org on public.audit_logs(organization_id);
create index if not exists idx_audit_actor on public.audit_logs(actor_user_id);
create index if not exists idx_audit_created on public.audit_logs(created_at desc);

-- =========================
-- FUNÇÕES DE AUTORIZAÇÃO (base RLS)
-- =========================
create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_profiles p
    where p.id = auth.uid() and p.is_platform_admin = true
  );
$$;

create or replace function public.is_org_member(org_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_platform_admin() or exists (
    select 1 from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
      and m.status = 'ativo'
  );
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles public.org_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_platform_admin() or exists (
    select 1 from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
      and m.status = 'ativo'
      and m.role = any(allowed_roles)
  );
$$;

create or replace function public.get_my_organizations()
returns table (organization_id uuid, role public.org_role, organization_name text, organization_status public.org_status)
language sql stable security definer set search_path = public as $$
  select m.organization_id, m.role, o.nome_fantasia, o.status
  from public.organization_members m
  join public.organizations o on o.id = m.organization_id
  where m.user_id = auth.uid() and m.status = 'ativo'
  order by o.nome_fantasia;
$$;

-- =========================
-- RLS
-- =========================
alter table public.organizations enable row level security;
alter table public.user_profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.organization_settings enable row level security;
alter table public.invitations enable row level security;
alter table public.audit_logs enable row level security;

-- user_profiles: próprio usuário lê/edita; platform_admin lê
drop policy if exists "profiles_select_own" on public.user_profiles;
create policy "profiles_select_own" on public.user_profiles
for select using (id = auth.uid() or public.is_platform_admin());
drop policy if exists "profiles_update_own" on public.user_profiles;
create policy "profiles_update_own" on public.user_profiles
for update using (id = auth.uid()) with check (id = auth.uid() and is_platform_admin = (select p.is_platform_admin from public.user_profiles p where p.id = auth.uid()));
drop policy if exists "profiles_insert_own" on public.user_profiles;
create policy "profiles_insert_own" on public.user_profiles
for insert with check (id = auth.uid());

-- organizations: membro vê sua org; platform_admin vê todas; criação autenticada (fica pendente)
drop policy if exists "orgs_select_member" on public.organizations;
create policy "orgs_select_member" on public.organizations
for select using (public.is_org_member(id));
drop policy if exists "orgs_insert_authenticated" on public.organizations;
create policy "orgs_insert_authenticated" on public.organizations
for insert to authenticated with check (created_by = auth.uid());
drop policy if exists "orgs_update_admin" on public.organizations;
create policy "orgs_update_admin" on public.organizations
for update using (public.has_org_role(id, array['org_admin']::public.org_role[]))
with check (public.has_org_role(id, array['org_admin']::public.org_role[]));

-- organization_members: membro vê membros da própria org; admin gerencia
drop policy if exists "members_select_org" on public.organization_members;
create policy "members_select_org" on public.organization_members
for select using (public.is_org_member(organization_id));
drop policy if exists "members_insert_admin" on public.organization_members;
create policy "members_insert_admin" on public.organization_members
for insert with check (public.has_org_role(organization_id, array['org_admin']::public.org_role[]) or public.is_platform_admin());
drop policy if exists "members_update_admin" on public.organization_members;
create policy "members_update_admin" on public.organization_members
for update using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]) or public.is_platform_admin())
with check (public.has_org_role(organization_id, array['org_admin']::public.org_role[]) or public.is_platform_admin());
drop policy if exists "members_delete_admin" on public.organization_members;
create policy "members_delete_admin" on public.organization_members
for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]) or public.is_platform_admin());

-- organization_settings
drop policy if exists "settings_select_member" on public.organization_settings;
create policy "settings_select_member" on public.organization_settings
for select using (public.is_org_member(organization_id));
drop policy if exists "settings_manage_admin" on public.organization_settings;
create policy "settings_manage_admin" on public.organization_settings
for all using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]))
with check (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

-- invitations
drop policy if exists "invitations_select_admin" on public.invitations;
create policy "invitations_select_admin" on public.invitations
for select using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]) or email = (auth.jwt() ->> 'email'));
drop policy if exists "invitations_insert_admin" on public.invitations;
create policy "invitations_insert_admin" on public.invitations
for insert with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists "invitations_update_admin" on public.invitations;
create policy "invitations_update_admin" on public.invitations
for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]) or email = (auth.jwt() ->> 'email'));

-- audit_logs: leitura por admin da org; inserts via sistema/usuário autenticado membro
drop policy if exists "audit_select_admin" on public.audit_logs;
create policy "audit_select_admin" on public.audit_logs
for select using (organization_id is not null and public.has_org_role(organization_id, array['org_admin']::public.org_role[]));
drop policy if exists "audit_insert_member" on public.audit_logs;
create policy "audit_insert_member" on public.audit_logs
for insert with check (
  actor_user_id = auth.uid() and (
    organization_id is null or public.is_org_member(organization_id)
  )
);

-- bootstrap: ao criar organização, criador vira org_admin (função segura)
create or replace function public.bootstrap_organization(
  p_razao_social text,
  p_nome_fantasia text,
  p_cnpj text default null,
  p_municipio text default null,
  p_estado text default 'AL'
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_org_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Não autenticado';
  end if;
  insert into public.organizations (razao_social, nome_fantasia, cnpj, municipio, estado, created_by, status)
  values (p_razao_social, p_nome_fantasia, p_cnpj, p_municipio, p_estado, auth.uid(), 'ativa')
  returning id into v_org_id;

  insert into public.organization_members (organization_id, user_id, role, status)
  values (v_org_id, auth.uid(), 'org_admin', 'ativo');

  insert into public.organization_settings (organization_id) values (v_org_id)
  on conflict (organization_id) do nothing;

  insert into public.audit_logs (organization_id, actor_user_id, action, table_name, record_id, new_data)
  values (v_org_id, auth.uid(), 'CREATE', 'organizations', v_org_id,
    jsonb_build_object('nome_fantasia', p_nome_fantasia));

  return v_org_id;
end; $$;

grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;
grant execute on function public.get_my_organizations() to authenticated;
grant execute on function public.bootstrap_organization(text,text,text,text,text) to authenticated;
