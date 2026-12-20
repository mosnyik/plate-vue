-- Which dish categories sit under "Drinks" on the diner menu; every other category is food.
alter table public.restaurants
  add column if not exists drink_categories text[] not null default '{Drinks}';
