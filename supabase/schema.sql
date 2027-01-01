-- Praisetech Coffee — Supabase schema (Postgres + Auth + Row Level Security)
-- Run this once in your Supabase project: SQL Editor -> New query -> paste -> Run.
--
-- Security model:
--   * Public visitors (anon) can READ available menu items, APPROVED reviews
--     and business settings, and can INSERT orders, reservations, enquiries
--     and PENDING reviews. They cannot read anyone's orders/reservations/
--     enquiries (private names, phones, emails stay private) and cannot
--     update or delete anything.
--   * The authenticated owner can read and manage everything.
--   * IMPORTANT: any authenticated user is treated as the owner, so after
--     creating your owner account you MUST disable public sign-ups
--     (Authentication -> Providers -> Email -> turn OFF "Allow new users to
--     sign up"). See README.md.

create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'Hot Coffee',
  price numeric(10,2) not null default 0 check (price >= 0),
  image_url text not null default '',
  badge text not null default '',
  available boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric(10,2) not null default 0 check (total >= 0),
  pickup_time text not null default '',
  notes text not null default '',
  status text not null default 'new'
    check (status in ('new','preparing','ready','collected','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null default '',
  date date not null,
  time text not null,
  guests int not null default 2 check (guests between 1 and 30),
  notes text not null default '',
  status text not null default 'new'
    check (status in ('new','confirmed','seated','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null,
  message text not null,
  status text not null default 'new'
    check (status in ('new','replied','closed')),
  created_at timestamptz not null default now()
);

-- No email/phone columns on reviews: public approved reviews never expose
-- private submitter details.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key check (id = 1),
  business_name text not null default 'Praisetech Coffee',
  tagline text not null default 'Enjoy Your Morning Coffee',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  hours text not null default ''
);

alter table public.menu_items   enable row level security;
alter table public.orders       enable row level security;
alter table public.reservations enable row level security;
alter table public.enquiries    enable row level security;
alter table public.reviews      enable row level security;
alter table public.settings     enable row level security;

-- Public reads ------------------------------------------------------------
drop policy if exists "public read available menu" on public.menu_items;
create policy "public read available menu"
  on public.menu_items for select
  to anon, authenticated
  using (available = true);

drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews"
  on public.reviews for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "public read settings" on public.settings;
create policy "public read settings"
  on public.settings for select
  to anon, authenticated
  using (true);

-- Public submissions (insert only; no read-back of private rows) ----------
drop policy if exists "public place orders" on public.orders;
create policy "public place orders"
  on public.orders for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "public book reservations" on public.reservations;
create policy "public book reservations"
  on public.reservations for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "public send enquiries" on public.enquiries;
create policy "public send enquiries"
  on public.enquiries for insert
  to anon, authenticated
  with check (status = 'new');

-- Visitors can only ever create PENDING reviews; approval is owner-only.
drop policy if exists "public submit pending reviews" on public.reviews;
create policy "public submit pending reviews"
  on public.reviews for insert
  to anon, authenticated
  with check (status = 'pending');

-- Owner (authenticated) full management -----------------------------------
-- Requires public sign-ups to be disabled; see the note at the top.
do $$
declare t text;
begin
  foreach t in array array['menu_items','orders','reservations','enquiries','reviews','settings']
  loop
    execute format('drop policy if exists "owner manages %s" on public.%I', t, t);
    execute format(
      'create policy "owner manages %s" on public.%I for all to authenticated using (true) with check (true)',
      t, t
    );
  end loop;
end $$;

-- Starter settings row -----------------------------------------------------
insert into public.settings (id, business_name, tagline, phone, email, address, hours)
values (
  1,
  'Praisetech Coffee',
  'Enjoy Your Morning Coffee',
  '+234 800 000 0000 (demo)',
  'hello@praisetechcoffee.example',
  'Demo address — replace with the real café address',
  'Mon–Fri 7:00am–8:00pm · Sat 8:00am–9:00pm · Sun 9:00am–6:00pm'
)
on conflict (id) do nothing;
