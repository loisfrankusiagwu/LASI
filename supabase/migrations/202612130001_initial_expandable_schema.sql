-- LASI expandable multi-organisation foundation
-- Apply once in Supabase SQL Editor. Safe to re-run for CREATE/ALTER policy setup.
begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  preferred_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  organization_type text not null default 'other'
    check (organization_type in ('individual','farm_group','cooperative','research','government','business','other')),
  country_code char(2),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member'
    check (role in ('owner','admin','agronomist','researcher','extension_officer','farmer','member','viewer')),
  status text not null default 'active' check (status in ('invited','active','suspended')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.countries (
  code char(2) primary key,
  name text not null,
  iso3 char(3),
  created_at timestamptz not null default now()
);

create table if not exists public.regions (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references public.countries(code),
  parent_region_id uuid references public.regions(id) on delete set null,
  name text not null,
  region_type text not null default 'admin1',
  external_code text,
  unique(country_code, parent_region_id, name)
);

create table if not exists public.crops (
  id uuid primary key default gen_random_uuid(),
  crop_code text not null unique,
  name text not null,
  scientific_name text,
  category text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.crop_varieties (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  name text not null,
  external_code text,
  characteristics jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  unique(crop_id, name)
);

create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  country_code char(2) references public.countries(code),
  region_id uuid references public.regions(id) on delete set null,
  locality text,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  area_value numeric(12,3),
  area_unit text,
  created_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crop_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farm_id uuid not null references public.farms(id) on delete cascade,
  crop_id uuid not null references public.crops(id),
  variety_id uuid references public.crop_varieties(id) on delete set null,
  planting_date date,
  expected_harvest_date date,
  actual_harvest_date date,
  area_value numeric(12,3),
  area_unit text,
  status text not null default 'planned'
    check (status in ('planned','planted','growing','harvested','failed','archived')),
  season_label text,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.observations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farm_id uuid not null references public.farms(id) on delete cascade,
  crop_record_id uuid references public.crop_records(id) on delete set null,
  observed_by uuid references public.profiles(id) on delete set null,
  observed_at timestamptz not null default now(),
  observation_type text not null default 'field_note',
  description text,
  symptoms jsonb not null default '[]'::jsonb,
  measurements jsonb not null default '{}'::jsonb,
  media_paths text[] not null default '{}',
  location jsonb not null default '{}'::jsonb,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending_review','verified','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.data_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  provider text,
  source_url text,
  data_categories text[] not null default '{}',
  licence_name text,
  licence_url text,
  access_method text,
  usage_notes text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','restricted','rejected')),
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  summary text,
  source_id uuid references public.data_sources(id) on delete set null,
  source_url text,
  crop_id uuid references public.crops(id) on delete set null,
  country_code char(2) references public.countries(code),
  evidence_type text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','disputed','rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.model_registry (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  model_key text not null,
  version text not null,
  purpose text not null,
  model_type text,
  status text not null default 'experimental'
    check (status in ('experimental','validation','approved','retired')),
  documentation_url text,
  limitations text,
  created_at timestamptz not null default now(),
  unique(organization_id, model_key, version)
);

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  model_id uuid references public.model_registry(id) on delete set null,
  farm_id uuid references public.farms(id) on delete cascade,
  crop_record_id uuid references public.crop_records(id) on delete set null,
  prediction_type text not null,
  result jsonb not null,
  confidence numeric(5,4) check (confidence is null or confidence between 0 and 1),
  uncertainty_notes text,
  evidence_refs jsonb not null default '[]'::jsonb,
  human_review_status text not null default 'not_reviewed'
    check (human_review_status in ('not_reviewed','reviewed','accepted','rejected','needs_follow_up')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.scenario_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farm_id uuid references public.farms(id) on delete set null,
  crop_id uuid references public.crops(id) on delete set null,
  model_id uuid references public.model_registry(id) on delete set null,
  scenario_name text not null,
  assumptions jsonb not null default '{}'::jsonb,
  outputs jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','running','completed','failed')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  farm_id uuid references public.farms(id) on delete cascade,
  crop_record_id uuid references public.crop_records(id) on delete set null,
  alert_type text not null,
  severity text not null default 'info' check (severity in ('info','low','medium','high','critical')),
  title text not null,
  message text,
  source_prediction_id uuid references public.predictions(id) on delete set null,
  status text not null default 'open' check (status in ('open','acknowledged','resolved','dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  table_name text not null,
  record_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_org_members_user on public.organization_members(user_id, status);
create index if not exists idx_farms_org on public.farms(organization_id);
create index if not exists idx_crop_records_org_farm on public.crop_records(organization_id, farm_id);
create index if not exists idx_observations_org_time on public.observations(organization_id, observed_at desc);
create index if not exists idx_research_org_status on public.research_records(organization_id, verification_status);
create index if not exists idx_predictions_org_time on public.predictions(organization_id, created_at desc);
create index if not exists idx_alerts_org_status on public.alerts(organization_id, status, created_at desc);
create index if not exists idx_scenarios_org_time on public.scenario_runs(organization_id, created_at desc);

create or replace function public.is_org_member(target_org uuid, allowed_roles text[] default null)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = auth.uid()
      and m.status = 'active'
      and (allowed_roles is null or m.role = any(allowed_roles))
  );
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.countries enable row level security;
alter table public.regions enable row level security;
alter table public.crops enable row level security;
alter table public.crop_varieties enable row level security;
alter table public.farms enable row level security;
alter table public.crop_records enable row level security;
alter table public.observations enable row level security;
alter table public.data_sources enable row level security;
alter table public.research_records enable row level security;
alter table public.model_registry enable row level security;
alter table public.predictions enable row level security;
alter table public.scenario_runs enable row level security;
alter table public.alerts enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists orgs_member_select on public.organizations;
create policy orgs_member_select on public.organizations for select to authenticated using (public.is_org_member(id));
drop policy if exists orgs_owner_update on public.organizations;
create policy orgs_owner_update on public.organizations for update to authenticated using (public.is_org_member(id, array['owner','admin'])) with check (public.is_org_member(id, array['owner','admin']));

drop policy if exists memberships_member_select on public.organization_members;
create policy memberships_member_select on public.organization_members for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists memberships_admin_manage on public.organization_members;
create policy memberships_admin_manage on public.organization_members for all to authenticated
using (public.is_org_member(organization_id, array['owner','admin']))
with check (public.is_org_member(organization_id, array['owner','admin']));

drop policy if exists countries_read_authenticated on public.countries;
create policy countries_read_authenticated on public.countries for select to authenticated using (true);
drop policy if exists regions_read_authenticated on public.regions;
create policy regions_read_authenticated on public.regions for select to authenticated using (true);
drop policy if exists crops_read_authenticated on public.crops;
create policy crops_read_authenticated on public.crops for select to authenticated using (true);
drop policy if exists varieties_read_authenticated on public.crop_varieties;
create policy varieties_read_authenticated on public.crop_varieties for select to authenticated using (true);
drop policy if exists data_sources_read_authenticated on public.data_sources;
create policy data_sources_read_authenticated on public.data_sources for select to authenticated using (true);

-- Tenant-owned operational tables: members can read; designated roles can write.
do $$
declare t text;
begin
  foreach t in array array['farms','crop_records','observations','research_records','predictions','scenario_runs','alerts'] loop
    execute format('drop policy if exists %I on public.%I', t || '_member_read', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_org_member(organization_id))', t || '_member_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_editor_write', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_org_member(organization_id, array[''owner'',''admin'',''agronomist'',''researcher'',''extension_officer''])) with check (public.is_org_member(organization_id, array[''owner'',''admin'',''agronomist'',''researcher'',''extension_officer'']))',
      t || '_editor_write', t
    );
  end loop;
end $$;

drop policy if exists models_read on public.model_registry;
create policy models_read on public.model_registry for select to authenticated
using (organization_id is null or public.is_org_member(organization_id));
drop policy if exists models_admin_write on public.model_registry;
create policy models_admin_write on public.model_registry for all to authenticated
using (organization_id is not null and public.is_org_member(organization_id, array['owner','admin']))
with check (organization_id is not null and public.is_org_member(organization_id, array['owner','admin']));

drop policy if exists audit_admin_read on public.audit_logs;
create policy audit_admin_read on public.audit_logs for select to authenticated
using (organization_id is not null and public.is_org_member(organization_id, array['owner','admin']));

-- updated_at maintenance
do $$
declare t text;
begin
  foreach t in array array['profiles','organizations','farms','crop_records','data_sources','research_records'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_set_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_set_updated_at', t);
  end loop;
end $$;

insert into public.countries(code, name, iso3) values ('NG','Nigeria','NGA')
on conflict (code) do nothing;

insert into public.crops(crop_code, name, scientific_name, category) values
 ('maize','Maize','Zea mays','cereal'),
 ('rice','Rice','Oryza sativa','cereal'),
 ('cassava','Cassava','Manihot esculenta','root_tuber'),
 ('tomato','Tomato','Solanum lycopersicum','vegetable')
on conflict (crop_code) do nothing;


-- Automatically create a profile when Supabase Auth creates a user.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Secure first-organisation onboarding: creator becomes its first owner.
create or replace function public.create_organization(
  org_name text,
  org_slug text default null,
  org_type text default 'other'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $
declare new_org_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if nullif(trim(org_name), '') is null then
    raise exception 'Organization name is required';
  end if;

  insert into public.profiles(id)
  values (auth.uid())
  on conflict (id) do nothing;

  insert into public.organizations(name, slug, organization_type, created_by)
  values (trim(org_name), nullif(trim(org_slug), ''), coalesce(nullif(trim(org_type), ''), 'other'), auth.uid())
  returning id into new_org_id;

  insert into public.organization_members(organization_id, user_id, role, status)
  values (new_org_id, auth.uid(), 'owner', 'active');

  return new_org_id;
end;
$;

revoke all on function public.create_organization(text, text, text) from public;
grant execute on function public.create_organization(text, text, text) to authenticated;

commit;
