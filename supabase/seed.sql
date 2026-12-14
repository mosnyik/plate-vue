-- Demo data. IDs match data/demo-menu.ts. Prices are placeholders in kobo (650000 = ₦6,500).
-- owner_id is left null; set it to your auth user id to edit from the owner app.
insert into public.restaurants (id, name, slug, currency) values
  ('00000000-0000-4000-8000-000000000001', 'Demo Grill', 'demo-grill', 'NGN');

insert into public.dishes (id, restaurant_id, name, description, price_kobo, category, sort_order) values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001',
   'Burger', 'Flame-grilled beef patty, cheddar, lettuce, tomato and house sauce.', 650000, 'Mains', 1),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000001',
   'Milkshake', 'Thick vanilla milkshake topped with whipped cream.', 400000, 'Drinks', 2),
  ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000001',
   'Arabian tea', 'Spiced black tea with cardamom and milk, served hot.', 250000, 'Drinks', 3);

insert into public.dish_assets (dish_id, kind, url) values
  ('00000000-0000-4000-8000-000000000101', 'photo',  '/images/burger.svg'),
  ('00000000-0000-4000-8000-000000000101', 'poster', '/images/burger.svg'),
  ('00000000-0000-4000-8000-000000000101', 'glb',    '/models/burger.glb'),
  ('00000000-0000-4000-8000-000000000102', 'photo',  '/images/milkshake.svg'),
  ('00000000-0000-4000-8000-000000000102', 'poster', '/images/milkshake.svg'),
  ('00000000-0000-4000-8000-000000000102', 'glb',    '/models/milkshake.glb'),
  ('00000000-0000-4000-8000-000000000103', 'photo',  '/images/arabian-tea.svg'),
  ('00000000-0000-4000-8000-000000000103', 'poster', '/images/arabian-tea.svg'),
  ('00000000-0000-4000-8000-000000000103', 'glb',    '/models/arabian-tea.glb');
