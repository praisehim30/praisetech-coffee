import type { MenuItem, Review, Settings } from './types';

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const CATEGORIES = ['All', 'Hot Coffee', 'Iced & Cold', 'Beans & Brew', 'Pastries'];

export const seedSettings: Settings = {
  business_name: 'Praisetech Coffee',
  tagline: 'Enjoy Your Morning Coffee',
  phone: '+234 800 000 0000 (demo)',
  email: 'hello@praisetechcoffee.example',
  address: 'Demo address — replace with the real café address',
  hours: 'Mon–Fri 7:00am–8:00pm · Sat 8:00am–9:00pm · Sun 9:00am–6:00pm',
};

export const seedMenu: MenuItem[] = [
  { id: 'm1', name: 'Praisetech Signature Latte', description: 'Double espresso, velvet steamed milk, house caramel and a whisper of cinnamon.', category: 'Hot Coffee', price: 7.99, image_url: img('photo-1541167760496-1628856ab772'), badge: 'Best seller', available: true, sort_order: 1 },
  { id: 'm2', name: 'Classic Cappuccino', description: 'Equal parts espresso, steamed milk and airy foam, dusted with cocoa.', category: 'Hot Coffee', price: 6.5, image_url: img('photo-1572442388796-11668a67e53d'), badge: '', available: true, sort_order: 2 },
  { id: 'm3', name: 'Morning Espresso', description: 'A bold double shot from single-origin beans, roasted in-house every week.', category: 'Hot Coffee', price: 4.5, image_url: img('photo-1510591509098-f4fdc6d0ff04'), badge: '', available: true, sort_order: 3 },
  { id: 'm4', name: 'Vanilla Flat White', description: 'Silky micro-foam over a ristretto shot with natural vanilla.', category: 'Hot Coffee', price: 6.99, image_url: img('photo-1509042239860-f550ce710b93'), badge: 'New', available: true, sort_order: 4 },
  { id: 'm5', name: 'Iced Caramel Latte', description: 'Chilled milk and espresso over ice, finished with caramel drizzle.', category: 'Iced & Cold', price: 7.5, image_url: img('photo-1517701550927-30cf4ba1dba5'), badge: 'Best seller', available: true, sort_order: 5 },
  { id: 'm6', name: 'Cold Brew Tonic', description: '18-hour cold brew, tonic water, orange peel and plenty of ice.', category: 'Iced & Cold', price: 8.25, image_url: img('photo-1461023058943-07fcbe16d735'), badge: '', available: true, sort_order: 6 },
  { id: 'm7', name: 'Mocha Frappe', description: 'Blended espresso, chocolate and cream — dessert and coffee in one glass.', category: 'Iced & Cold', price: 8.99, image_url: img('photo-1578314675249-a6910f80cc4e'), badge: '', available: true, sort_order: 7 },
  { id: 'm8', name: 'House Blend Beans 250g', description: 'Our signature medium roast, whole bean, roasted fresh every Monday.', category: 'Beans & Brew', price: 14.99, image_url: img('photo-1447933601403-0c6688de566e'), badge: 'Take home', available: true, sort_order: 8 },
  { id: 'm9', name: 'Single-Origin Beans 250g', description: 'Rotating origin with tasting notes on every bag. Ask our baristas.', category: 'Beans & Brew', price: 17.5, image_url: img('photo-1498804103079-a6351b050096'), badge: '', available: true, sort_order: 9 },
  { id: 'm10', name: 'Butter Croissant', description: 'Flaky, golden and baked fresh each morning.', category: 'Pastries', price: 4.25, image_url: img('photo-1555507036-ab1f4038808a'), badge: '', available: true, sort_order: 10 },
  { id: 'm11', name: 'Banana Bread Slice', description: 'Toasted, buttered and perfect beside a flat white.', category: 'Pastries', price: 3.99, image_url: img('photo-1606101273945-e9eba91c0dc4'), badge: '', available: true, sort_order: 11 },
  { id: 'm12', name: 'Chocolate Brownie', description: 'Dense, fudgy, with a crackly top and sea-salt finish.', category: 'Pastries', price: 4.75, image_url: img('photo-1606313564200-e75d5e30476c'), badge: 'Kids love it', available: true, sort_order: 12 },
];

export const seedReviews: Review[] = [
  { id: 'r1', name: 'Adaeze O.', rating: 5, body: 'The signature latte genuinely changed my mornings. Fast pickup, friendly baristas, and the space is beautiful for working.', status: 'approved', created_at: '2026-12-18T09:12:00Z' },
  { id: 'r2', name: 'Tunde B.', rating: 5, body: 'Ordered ahead on the website and my coffee was waiting when I arrived. This is how every café should work.', status: 'approved', created_at: '2026-12-20T14:03:00Z' },
  { id: 'r3', name: 'Sarah M.', rating: 4, body: 'Lovely atmosphere, great cold brew, and booking a table for our team meeting took one minute.', status: 'approved', created_at: '2026-12-22T11:45:00Z' },
  { id: 'r4', name: 'Chiamaka N.', rating: 5, body: 'Bought the house blend beans to take home — fresh, fragrant and fairly priced. Already a regular.', status: 'approved', created_at: '2026-12-27T08:30:00Z' },
];

export const money = (n: number) => `$${n.toFixed(2)}`;
export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export const orderRef = () =>
  'PC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
