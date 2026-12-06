insert into public.dr_categories (name, slug, description, image, tone) values
  ('Fruit',      'fruit',      'Sun-ripened fruit, chosen for flavour.',      '/images/category-fruit.webp',      'peach'),
  ('Vegetables', 'vegetables', 'Everyday vegetables, fresh from the market.', '/images/category-vegetables.webp', 'sage'),
  ('Bundles',    'bundles',    'Mixed boxes for the week ahead.',             '/images/hero.webp',       'sage')
on conflict (slug) do nothing;

-- Product catalogue: real fruit and vegetable names, each with its own photo.
insert into public.dr_products
  (name, slug, category_id, price, original_price, unit, stock, image, description, featured)
values
  -- Fruit
  ('Valencia Oranges', 'valencia-oranges',
    (select id from public.dr_categories where slug = 'fruit'),
    24.00, 28.00, '2 kg box', 40, '/images/products/valencia-oranges.webp',
    'Thin-skinned, juicy Valencia oranges — sweet enough to eat and full of juice for the morning press.', true),
  ('Hass Avocados', 'hass-avocados',
    (select id from public.dr_categories where slug = 'fruit'),
    19.50, null, 'Pack of 4', 60, '/images/products/hass-avocados.webp',
    'Creamy Hass avocados with pebbled dark skin, ripe in two to three days. Perfect for toast and salads.', true),
  ('Red Seedless Grapes', 'red-seedless-grapes',
    (select id from public.dr_categories where slug = 'fruit'),
    32.00, null, '1 kg punnet', 25, '/images/products/red-seedless-grapes.webp',
    'Plump crimson grapes, crisp-skinned and seedless — a lunchbox favourite straight from the punnet.', false),
  ('Alphonso Mangoes', 'alphonso-mangoes',
    (select id from public.dr_categories where slug = 'fruit'),
    36.00, 42.00, 'Box of 3', 24, '/images/products/alphonso-mangoes.webp',
    'The king of mangoes: saffron-orange flesh, almost no fibre and a honeyed aroma when fully ripe.', true),
  ('Cavendish Bananas', 'cavendish-bananas',
    (select id from public.dr_categories where slug = 'fruit'),
    12.00, null, 'Approx. 1 kg bunch', 70, '/images/products/cavendish-bananas.webp',
    'Everyday Cavendish bananas, picked slightly green so they arrive ready to ripen at home.', false),
  ('Royal Gala Apples', 'royal-gala-apples',
    (select id from public.dr_categories where slug = 'fruit'),
    16.50, 19.00, '1 kg, 5–6 apples', 65, '/images/products/royal-gala-apples.webp',
    'Crisp, sweet Gala apples with red-gold striping — the reliable choice for snacking and lunchboxes.', false),
  ('Fresh Strawberries', 'fresh-strawberries',
    (select id from public.dr_categories where slug = 'fruit'),
    18.00, null, '500 g punnet', 35, '/images/products/fresh-strawberries.webp',
    'Deep red strawberries with a fragrant sweetness, picked at ripeness and packed the same day.', true),
  -- Vegetables
  ('Vine Tomatoes', 'vine-tomatoes',
    (select id from public.dr_categories where slug = 'vegetables'),
    14.00, 16.00, '750 g', 80, '/images/products/vine-tomatoes.webp',
    'Ripe vine tomatoes sold on the truss, with a deep sweet flavour for salads, roasting and sauces.', true),
  ('Baby Spinach', 'baby-spinach',
    (select id from public.dr_categories where slug = 'vegetables'),
    11.00, null, '250 g bag', 55, '/images/products/baby-spinach.webp',
    'Tender baby spinach leaves, triple-washed and ready for salads, smoothies or a quick wilt in the pan.', false),
  ('Kabocha Pumpkin', 'kabocha-pumpkin',
    (select id from public.dr_categories where slug = 'vegetables'),
    17.50, null, 'Whole, approx. 1.2 kg', 30, '/images/products/kabocha-pumpkin.webp',
    'Japanese kabocha with dry, chestnut-sweet orange flesh that roasts and mashes beautifully.', false),
  -- Bundles
  ('Weekly Fresh Box', 'weekly-fresh-box',
    (select id from public.dr_categories where slug = 'bundles'),
    89.00, 105.00, 'Mixed box', 20, '/images/hero.webp',
    'A balanced mix of seasonal fruit and vegetables, enough for a family week.', true)
on conflict (slug) do update set
  name           = excluded.name,
  category_id    = excluded.category_id,
  price          = excluded.price,
  original_price = excluded.original_price,
  unit           = excluded.unit,
  image          = excluded.image,
  description    = excluded.description,
  featured       = excluded.featured;
