-- Platevue: optional dish details used by the diner dish page and the owner editor.
-- All nullable, so existing rows and clients keep working.
alter table public.dishes
  add column if not exists heat text check (heat in ('mild', 'medium', 'hot')),
  add column if not exists serves integer check (serves > 0),
  add column if not exists prep_minutes integer check (prep_minutes >= 0),
  add column if not exists width_cm numeric check (width_cm > 0);

-- Optional welcome-screen details.
alter table public.restaurants
  add column if not exists area text,
  add column if not exists hours text,
  add column if not exists cover_url text;
