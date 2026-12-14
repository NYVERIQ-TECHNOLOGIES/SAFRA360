-- SAFRA360 - Fase 2: Domínio agrícola/comercial base (tabelas principais + RLS)
-- Depende de 0001_phase1_foundation.sql

do $$ begin create type public.farmer_status as enum ('ativo','suspenso'); exception when duplicate_object then null; end $$;
do $$ begin create type public.season_status as enum ('planejada','em_andamento','colhida','cancelada'); exception when duplicate_object then null; end $$;
do $$ begin create type public.production_type as enum ('planejada','realizada','perda'); exception when duplicate_object then null; end $$;
do $$ begin create type public.listing_status as enum ('ativo','pausado','encerrado'); exception when duplicate_object then null; end $$;
do $$ begin create type public.order_status as enum ('rascunho','pendente','confirmado','em_entrega','concluido','cancelado'); exception when duplicate_object then null; end $$;

-- AGRICULTORES
create table if not exists public.farmers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  cpf_masked text, -- armazenar mascarado/criptografado via app; nunca expor em listagens abertas
  phone text,
  email text,
  address text,
  municipality text,
  community text,
  birth_date date,
  association_date date,
  status public.farmer_status not null default 'ativo',
  photo_url text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists idx_farmers_org on public.farmers(organization_id);
create index if not exists idx_farmers_name on public.farmers(organization_id, full_name);
create trigger trg_farmers_updated_at before update on public.farmers
for each row execute function public.set_updated_at();

-- PROPRIEDADES
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  name text not null,
  municipality text,
  state text default 'AL',
  latitude numeric(10,7),
  longitude numeric(10,7),
  area_total_ha numeric(12,3) check (area_total_ha is null or area_total_ha >= 0),
  area_produtiva_ha numeric(12,3) check (area_produtiva_ha is null or area_produtiva_ha >= 0),
  property_type text,
  irrigation_type text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists idx_properties_org on public.properties(organization_id);
create index if not exists idx_properties_farmer on public.properties(farmer_id);
create trigger trg_properties_updated_at before update on public.properties
for each row execute function public.set_updated_at();

-- SAFRAS / CULTURAS
create table if not exists public.crop_seasons (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  crop_name text not null,
  variety text,
  category text,
  production_method text,
  area_ha numeric(12,3) check (area_ha is null or area_ha >= 0),
  planting_date date,
  expected_harvest_date date,
  expected_quantity numeric(14,3) check (expected_quantity is null or expected_quantity >= 0),
  unit text default 'kg',
  status public.season_status not null default 'planejada',
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint crop_dates_check check (expected_harvest_date is null or planting_date is null or expected_harvest_date >= planting_date)
);
create index if not exists idx_crop_seasons_org on public.crop_seasons(organization_id);
create index if not exists idx_crop_seasons_property on public.crop_seasons(property_id);
create index if not exists idx_crop_seasons_farmer on public.crop_seasons(farmer_id);
create index if not exists idx_crop_seasons_harvest on public.crop_seasons(expected_harvest_date);
create trigger trg_crop_seasons_updated_at before update on public.crop_seasons
for each row execute function public.set_updated_at();

-- PRODUÇÃO
create table if not exists public.production_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  crop_season_id uuid not null references public.crop_seasons(id) on delete cascade,
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  record_type public.production_type not null,
  quantity numeric(14,3) not null check (quantity >= 0),
  unit text not null default 'kg',
  record_date date not null default current_date,
  loss_reason text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_production_org on public.production_records(organization_id);
create index if not exists idx_production_season on public.production_records(crop_season_id);
create index if not exists idx_production_date on public.production_records(record_date);

-- CATÁLOGO / MERCADO (base)
create table if not exists public.product_listings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farmer_id uuid references public.farmers(id) on delete set null,
  crop_season_id uuid references public.crop_seasons(id) on delete set null,
  title text not null,
  product_name text not null,
  description text,
  quantity_available numeric(14,3) not null check (quantity_available >= 0),
  unit text not null default 'kg',
  price_per_unit numeric(12,2) check (price_per_unit is null or price_per_unit >= 0),
  available_from date,
  municipality text,
  status public.listing_status not null default 'ativo',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_listings_org on public.product_listings(organization_id);
create index if not exists idx_listings_status on public.product_listings(status);
create trigger trg_listings_updated_at before update on public.product_listings
for each row execute function public.set_updated_at();

-- COMPRADORES E PEDIDOS (base)
create table if not exists public.buyers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  document text,
  email text,
  phone text,
  municipality text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_buyers_org on public.buyers(organization_id);
create trigger trg_buyers_updated_at before update on public.buyers
for each row execute function public.set_updated_at();

create table if not exists public.sales_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  buyer_id uuid references public.buyers(id) on delete set null,
  status public.order_status not null default 'rascunho',
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_org on public.sales_orders(organization_id);
create index if not exists idx_orders_status on public.sales_orders(status);
create trigger trg_orders_updated_at before update on public.sales_orders
for each row execute function public.set_updated_at();

create table if not exists public.sales_order_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  order_id uuid not null references public.sales_orders(id) on delete cascade,
  listing_id uuid references public.product_listings(id) on delete set null,
  product_name text not null,
  quantity numeric(14,3) not null check (quantity > 0),
  unit text not null default 'kg',
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  line_total numeric(14,2) generated always as (quantity * unit_price) stored,
  created_at timestamptz not null default now()
);
create index if not exists idx_order_items_org on public.sales_order_items(organization_id);
create index if not exists idx_order_items_order on public.sales_order_items(order_id);

-- NOTIFICAÇÕES
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'geral',
  read_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);
create index if not exists idx_notifications_org on public.notifications(organization_id);

-- =========================
-- RLS (padrão por organização)
-- =========================
alter table public.farmers enable row level security;
alter table public.properties enable row level security;
alter table public.crop_seasons enable row level security;
alter table public.production_records enable row level security;
alter table public.product_listings enable row level security;
alter table public.buyers enable row level security;
alter table public.sales_orders enable row level security;
alter table public.sales_order_items enable row level security;
alter table public.notifications enable row level security;

-- farmers
drop policy if exists farmers_select on public.farmers;
create policy farmers_select on public.farmers for select using (public.is_org_member(organization_id));
drop policy if exists farmers_insert on public.farmers;
create policy farmers_insert on public.farmers for insert with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists farmers_update on public.farmers;
create policy farmers_update on public.farmers for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists farmers_delete on public.farmers;
create policy farmers_delete on public.farmers for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

-- properties
drop policy if exists properties_select on public.properties;
create policy properties_select on public.properties for select using (public.is_org_member(organization_id));
drop policy if exists properties_insert on public.properties;
create policy properties_insert on public.properties for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists properties_update on public.properties;
create policy properties_update on public.properties for update using (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists properties_delete on public.properties;
create policy properties_delete on public.properties for delete using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));

-- crop_seasons
drop policy if exists crop_seasons_select on public.crop_seasons;
create policy crop_seasons_select on public.crop_seasons for select using (public.is_org_member(organization_id));
drop policy if exists crop_seasons_insert on public.crop_seasons;
create policy crop_seasons_insert on public.crop_seasons for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists crop_seasons_update on public.crop_seasons;
create policy crop_seasons_update on public.crop_seasons for update using (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists crop_seasons_delete on public.crop_seasons;
create policy crop_seasons_delete on public.crop_seasons for delete using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));

-- production_records
drop policy if exists production_select on public.production_records;
create policy production_select on public.production_records for select using (public.is_org_member(organization_id));
drop policy if exists production_insert on public.production_records;
create policy production_insert on public.production_records for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists production_update on public.production_records;
create policy production_update on public.production_records for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists production_delete on public.production_records;
create policy production_delete on public.production_records for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

-- product_listings
drop policy if exists listings_select on public.product_listings;
create policy listings_select on public.product_listings for select using (public.is_org_member(organization_id));
drop policy if exists listings_insert on public.product_listings;
create policy listings_insert on public.product_listings for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists listings_update on public.product_listings;
create policy listings_update on public.product_listings for update using (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor','agricultor']::public.org_role[]));
drop policy if exists listings_delete on public.product_listings;
create policy listings_delete on public.product_listings for delete using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));

-- buyers
drop policy if exists buyers_select on public.buyers;
create policy buyers_select on public.buyers for select using (public.is_org_member(organization_id));
drop policy if exists buyers_insert on public.buyers;
create policy buyers_insert on public.buyers for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','comprador']::public.org_role[]));
drop policy if exists buyers_update on public.buyers;
create policy buyers_update on public.buyers for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists buyers_delete on public.buyers;
create policy buyers_delete on public.buyers for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

-- orders / items
drop policy if exists orders_select on public.sales_orders;
create policy orders_select on public.sales_orders for select using (public.is_org_member(organization_id));
drop policy if exists orders_insert on public.sales_orders;
create policy orders_insert on public.sales_orders for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','comprador']::public.org_role[]));
drop policy if exists orders_update on public.sales_orders;
create policy orders_update on public.sales_orders for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists orders_delete on public.sales_orders;
create policy orders_delete on public.sales_orders for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

drop policy if exists order_items_select on public.sales_order_items;
create policy order_items_select on public.sales_order_items for select using (public.is_org_member(organization_id));
drop policy if exists order_items_insert on public.sales_order_items;
create policy order_items_insert on public.sales_order_items for insert with check (public.has_org_role(organization_id, array['org_admin','gestor','comprador']::public.org_role[]));
drop policy if exists order_items_update on public.sales_order_items;
create policy order_items_update on public.sales_order_items for update using (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[])) with check (public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
drop policy if exists order_items_delete on public.sales_order_items;
create policy order_items_delete on public.sales_order_items for delete using (public.has_org_role(organization_id, array['org_admin']::public.org_role[]));

-- notifications: usuário só vê as próprias
drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications for select using (user_id = auth.uid());
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notifications_insert_member on public.notifications;
create policy notifications_insert_member on public.notifications for insert with check (organization_id is null or public.has_org_role(organization_id, array['org_admin','gestor']::public.org_role[]));
