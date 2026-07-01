-- IkarusPay MVP schema
-- Lojas, produtos, encomendas. Ver README para decisões de design.

create extension if not exists "pgcrypto";

-- ============================================================
-- stores
-- ============================================================
create table stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  subdomain text not null unique,
  business_type text not null check (business_type in ('moda','alimentacao','eletronica','beleza','casa','outro')),
  logo_url text,
  color_palette text not null default 'ocean' check (color_palette in ('ocean','sunset','forest','mono')),
  phone text not null,
  whatsapp text,
  address text not null,
  city text not null,
  province text not null,
  status text not null default 'draft' check (status in ('draft','active')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- subdomínio: minúsculas, alfanumérico e hífen, 3-30 chars
alter table stores add constraint subdomain_format
  check (subdomain ~ '^[a-z0-9](-?[a-z0-9]){2,29}$');

create index stores_subdomain_idx on stores (subdomain);

-- ============================================================
-- products
-- ============================================================
create table products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  price numeric(12,2) not null check (price >= 0),
  description varchar(280),
  photo_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_store_id_idx on products (store_id);

-- ============================================================
-- orders
-- ============================================================
create table orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed')),
  payment_method text,
  payment_reference text,
  total_amount numeric(12,2) not null check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_store_id_idx on orders (store_id);

-- ============================================================
-- order_items
-- ============================================================
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0),
  subtotal numeric(12,2) not null check (subtotal >= 0)
);

create index order_items_order_id_idx on order_items (order_id);

-- ============================================================
-- updated_at trigger helper
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger stores_set_updated_at before update on stores
  for each row execute function set_updated_at();

create trigger products_set_updated_at before update on products
  for each row execute function set_updated_at();

create trigger orders_set_updated_at before update on orders
  for each row execute function set_updated_at();
