-- Visual Menu: initial schema
create extension if not exists pgcrypto;

create table public.restaurants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  owner_id    uuid references auth.users (id) on delete set null,
  currency    text not null default 'NGN',
  updated_at  timestamptz not null default now()
);

create table public.dishes (
  id             uuid primary key default gen_random_uuid(),
  restaurant_id  uuid not null references public.restaurants (id) on delete cascade,
  name           text not null,
  description    text not null default '',
  price_kobo     integer not null check (price_kobo >= 0),
  category       text not null default 'Mains',
  sold_out       boolean not null default false,
  sort_order     integer not null default 0,
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);
create index dishes_restaurant_idx on public.dishes (restaurant_id, sort_order);

create table public.dish_assets (
  id          uuid primary key default gen_random_uuid(),
  dish_id     uuid not null references public.dishes (id) on delete cascade,
  kind        text not null check (kind in ('photo', 'glb', 'usdz', 'poster')),
  url         text not null,
  bytes       integer,
  updated_at  timestamptz not null default now()
);
create index dish_assets_dish_idx on public.dish_assets (dish_id);

create table public.view_events (
  id             uuid primary key default gen_random_uuid(),
  restaurant_id  uuid not null references public.restaurants (id) on delete cascade,
  dish_id        uuid references public.dishes (id) on delete set null,
  type           text not null check (type in ('menu_open', 'dish_open', 'model_view', 'ar_launch')),
  duration_ms    integer,
  session_id     text,
  source         text,
  created_at     timestamptz not null default now()
);
create index view_events_restaurant_idx on public.view_events (restaurant_id, created_at);

-- Keep updated_at current on every write (used for offline sync conflict checks).
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger restaurants_touch before update on public.restaurants
  for each row execute function public.touch_updated_at();
create trigger dishes_touch before update on public.dishes
  for each row execute function public.touch_updated_at();
create trigger dish_assets_touch before update on public.dish_assets
  for each row execute function public.touch_updated_at();

-- Row level security ---------------------------------------------------------
alter table public.restaurants enable row level security;
alter table public.dishes      enable row level security;
alter table public.dish_assets enable row level security;
alter table public.view_events enable row level security;

-- Anyone (diners) can read menus.
create policy "public read restaurants" on public.restaurants for select using (true);
create policy "public read dishes"      on public.dishes      for select using (true);
create policy "public read dish_assets" on public.dish_assets for select using (true);

-- Anyone can log view events; nobody can read them with the anon key.
create policy "public insert view_events" on public.view_events for insert with check (true);

-- Only the owner can write their restaurant and its dishes/assets.
create policy "owner writes restaurants" on public.restaurants
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owner writes dishes" on public.dishes
  for all
  using (exists (select 1 from public.restaurants r
                 where r.id = dishes.restaurant_id and r.owner_id = auth.uid()))
  with check (exists (select 1 from public.restaurants r
                      where r.id = dishes.restaurant_id and r.owner_id = auth.uid()));

create policy "owner writes dish_assets" on public.dish_assets
  for all
  using (exists (select 1 from public.dishes d join public.restaurants r on r.id = d.restaurant_id
                 where d.id = dish_assets.dish_id and r.owner_id = auth.uid()))
  with check (exists (select 1 from public.dishes d join public.restaurants r on r.id = d.restaurant_id
                      where d.id = dish_assets.dish_id and r.owner_id = auth.uid()));

create policy "owner reads view_events" on public.view_events
  for select using (exists (select 1 from public.restaurants r
                            where r.id = view_events.restaurant_id and r.owner_id = auth.uid()));
