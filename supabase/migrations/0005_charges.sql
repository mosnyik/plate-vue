-- Taxes and charges added on top of the menu prices, e.g. [{"name": "VAT", "percent": 7.5}].
alter table public.restaurants
  add column if not exists charges jsonb not null default '[]';
