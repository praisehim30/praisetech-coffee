-- Optional demo seed: sample menu + approved sample reviews.
-- Run AFTER schema.sql if you want the live site to start with the same
-- sample content as the showcase demo. Delete/replace from the owner
-- backend (/admin) when rebranding for a real café.

insert into public.menu_items (name, description, category, price, image_url, badge, available, sort_order) values
  ('Praisetech Signature Latte', 'Double espresso, velvet steamed milk, house caramel and a whisper of cinnamon.', 'Hot Coffee', 7.99, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=80', 'Best seller', true, 1),
  ('Classic Cappuccino', 'Equal parts espresso, steamed milk and airy foam, dusted with cocoa.', 'Hot Coffee', 6.50, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=80', '', true, 2),
  ('Morning Espresso', 'A bold double shot from single-origin beans, roasted in-house every week.', 'Hot Coffee', 4.50, 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=900&q=80', '', true, 3),
  ('Vanilla Flat White', 'Silky micro-foam over a ristretto shot with natural vanilla.', 'Hot Coffee', 6.99, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80', 'New', true, 4),
  ('Iced Caramel Latte', 'Chilled milk and espresso over ice, finished with caramel drizzle.', 'Iced & Cold', 7.50, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80', 'Best seller', true, 5),
  ('Cold Brew Tonic', '18-hour cold brew, tonic water, orange peel and plenty of ice.', 'Iced & Cold', 8.25, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80', '', true, 6),
  ('Mocha Frappe', 'Blended espresso, chocolate and cream — dessert and coffee in one glass.', 'Iced & Cold', 8.99, 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=900&q=80', '', true, 7),
  ('House Blend Beans 250g', 'Our signature medium roast, whole bean, roasted fresh every Monday.', 'Beans & Brew', 14.99, 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80', 'Take home', true, 8),
  ('Single-Origin Beans 250g', 'Rotating origin with tasting notes on every bag. Ask our baristas.', 'Beans & Brew', 17.50, 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=900&q=80', '', true, 9),
  ('Butter Croissant', 'Flaky, golden and baked fresh each morning.', 'Pastries', 4.25, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80', '', true, 10),
  ('Banana Bread Slice', 'Toasted, buttered and perfect beside a flat white.', 'Pastries', 3.99, 'https://images.unsplash.com/photo-1606101273945-e9eba91c0dc4?auto=format&fit=crop&w=900&q=80', '', true, 11),
  ('Chocolate Brownie', 'Dense, fudgy, with a crackly top and sea-salt finish.', 'Pastries', 4.75, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80', 'Kids love it', true, 12);

insert into public.reviews (name, rating, body, status) values
  ('Adaeze O.', 5, 'The signature latte genuinely changed my mornings. Fast pickup, friendly baristas, and the space is beautiful for working.', 'approved'),
  ('Tunde B.', 5, 'Ordered ahead on the website and my coffee was waiting when I arrived. This is how every café should work.', 'approved'),
  ('Sarah M.', 4, 'Lovely atmosphere, great cold brew, and booking a table for our team meeting took one minute.', 'approved'),
  ('Chiamaka N.', 5, 'Bought the house blend beans to take home — fresh, fragrant and fairly priced. Already a regular.', 'approved');
