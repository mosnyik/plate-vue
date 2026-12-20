-- Options with their own price, e.g. [{"label":"Veg","price_kobo":950000,"photo":"/images/…"}, …].
-- dishes.price_kobo holds the lowest option price. Null for dishes with one price.
alter table public.dishes
  add column if not exists variants jsonb check (jsonb_typeof(variants) = 'array');
