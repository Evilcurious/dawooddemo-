-- ---------------------------------------------------------------------------
-- Dijla Ravi — sample catalogue (optional)
--
-- Run AFTER supabase/schema.sql. Gives the storefront something to display
-- while you photograph and price your real inventory. Edit or delete these
-- rows from Store admin → Catalogue; prices are AED and are placeholders.
-- Images reference /images/... paths that ship with the site.
-- ---------------------------------------------------------------------------

insert into public.dr_categories (name, slug, description, image, tone) values
  ('Fruit',      'fruit',      'Sun-ripened fruit, chosen for flavour.',        '/images/hero.webp',       'peach'),
  ('Vegetables', 'vegetables', 'Everyday vegetables, fresh from the market.',   '/images/vegetables.webp', 'sage'),
  ('Bundles',    'bundles',    'Mixed boxes for the week ahead.',               '/images/hero.webp',       'sage')
on conflict (slug) do nothing;

insert into public.dr_products
  (name, slug, category_id, price, original_price, unit, stock, image, description, featured)
values
  ('Valencia Oranges', 'valencia-oranges',
    (select id from public.dr_categories where slug = 'fruit'),
    24.00, 28.00, '2 kg box', 40, '/images/hero.webp',
    'Sweet, juicy oranges for breakfast and juice. Grown in the sun and packed on the day of delivery.', true),
  ('Hass Avocados', 'hass-avocados',
    (select id from public.dr_categories where slug = 'fruit'),
    19.50, null, 'Pack of 4', 60, '/images/hero.webp',
    'Creamy Hass avocados, ready to eat in two to three days.', true),
  ('Red Seedless Grapes', 'red-seedless-grapes',
    (select id from public.dr_categories where slug = 'fruit'),
    32.00, null, '1 kg punnet', 25, '/images/hero.webp',
    'Crisp, sweet and seedless — a lunchbox favourite.', false),
  ('Vine Tomatoes', 'vine-tomatoes',
    (select id from public.dr_categories where slug = 'vegetables'),
    14.00, 16.00, '750 g', 80, '/images/vegetables.webp',
    'Ripe vine tomatoes with a deep, sweet flavour for salads and sauces.', true),
  ('Baby Spinach', 'baby-spinach',
    (select id from public.dr_categories where slug = 'vegetables'),
    11.00, null, '250 g bag', 55, '/images/vegetables.webp',
    'Tender baby leaves, washed and ready for smoothies or salads.', false),
  ('Kabocha Pumpkin', 'kabocha-pumpkin',
    (select id from public.dr_categories where slug = 'vegetables'),
    17.50, null, 'Whole, approx. 1.2 kg', 30, '/images/vegetables.webp',
    'Naturally sweet orange flesh that roasts beautifully.', false),
  ('Weekly Fresh Box', 'weekly-fresh-box',
    (select id from public.dr_categories where slug = 'bundles'),
    89.00, 105.00, 'Mixed box', 20, '/images/hero.webp',
    'A balanced mix of seasonal fruit and vegetables, enough for a family week.', true)
on conflict (slug) do nothing;
