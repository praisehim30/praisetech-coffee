import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react';
import { supabase, isDemoMode } from './supabase';
import { seedMenu, seedReviews, seedSettings, uid, orderRef } from './seed';
import type {
  CartLine, Enquiry, MenuItem, Order, Reservation, Review, Settings,
} from './types';

interface AdminData {
  orders: Order[];
  reservations: Reservation[];
  enquiries: Enquiry[];
  reviews: Review[];
}

interface Store {
  demoMode: boolean;
  loading: boolean;
  menu: MenuItem[];
  reviews: Review[]; // approved, public
  settings: Settings;
  cart: CartLine[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (item: MenuItem) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  placeOrder: (f: { customer_name: string; phone: string; email: string; pickup_time: string; notes: string }) => Promise<string>;
  submitReservation: (f: Omit<Reservation, 'id' | 'status' | 'created_at'>) => Promise<void>;
  submitEnquiry: (f: Omit<Enquiry, 'id' | 'status' | 'created_at'>) => Promise<void>;
  submitReview: (f: { name: string; rating: number; body: string }) => Promise<void>;
  // admin
  isAdmin: boolean;
  adminLabel: string;
  demoHasAccount: boolean;
  demoSetup: (username: string, password: string) => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  adminData: AdminData;
  refreshAdmin: () => Promise<void>;
  setRowStatus: (table: 'orders' | 'reservations' | 'enquiries' | 'reviews', id: string, status: string) => Promise<void>;
  deleteRow: (table: 'orders' | 'reservations' | 'enquiries' | 'reviews' | 'menu_items', id: string) => Promise<void>;
  saveMenuItem: (item: MenuItem) => Promise<void>;
  saveSettings: (s: Settings) => Promise<void>;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside provider');
  return s;
};

const LS = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem('pc_' + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch { return fallback; }
  },
  set(key: string, value: unknown) {
    try { localStorage.setItem('pc_' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

// Demo-only password hashing. This protects nothing real — it only stops the
// demo admin password sitting in plain text in localStorage. Real security
// comes from Supabase Auth + RLS once the backend is connected.
const demoHash = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return 'h' + h.toString(36);
};

const emptyAdmin: AdminData = { orders: [], reservations: [], enquiries: [], reviews: [] };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<Settings>(seedSettings);
  const [cart, setCart] = useState<CartLine[]>(() => LS.get('cart', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLabel, setAdminLabel] = useState('');
  const [adminData, setAdminData] = useState<AdminData>(emptyAdmin);
  const [demoHasAccount, setDemoHasAccount] = useState(
    () => !!LS.get<{ username: string } | null>('admin_account', null),
  );

  useEffect(() => { LS.set('cart', cart); }, [cart]);

  const loadPublic = useCallback(async () => {
    if (isDemoMode || !supabase) {
      setMenu(LS.get('menu', seedMenu));
      const all = LS.get<Review[]>('reviews', seedReviews);
      setReviews(all.filter((r) => r.status === 'approved'));
      setSettings(LS.get('settings', seedSettings));
      setLoading(false);
      return;
    }
    const [m, r, s] = await Promise.all([
      supabase.from('menu_items').select('*').eq('available', true).order('sort_order'),
      supabase.from('reviews').select('*').eq('status', 'approved').order('created_at', { ascending: false }),
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (m.data) setMenu(m.data as MenuItem[]);
    if (r.data) setReviews(r.data as Review[]);
    if (s.data) setSettings(s.data as Settings);
    setLoading(false);
  }, []);

  useEffect(() => { loadPublic(); }, [loadPublic]);

  const refreshAdmin = useCallback(async () => {
    if (isDemoMode || !supabase) {
      setAdminData({
        orders: LS.get('orders', []),
        reservations: LS.get('reservations', []),
        enquiries: LS.get('enquiries', []),
        reviews: LS.get('reviews', seedReviews),
      });
      setMenu(LS.get('menu', seedMenu));
      return;
    }
    const [o, rv, e, rw, m] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('reservations').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('menu_items').select('*').order('sort_order'),
    ]);
    setAdminData({
      orders: (o.data ?? []) as Order[],
      reservations: (rv.data ?? []) as Reservation[],
      enquiries: (e.data ?? []) as Enquiry[],
      reviews: (rw.data ?? []) as Review[],
    });
    if (m.data) setMenu(m.data as MenuItem[]);
  }, []);

  // Restore sessions
  useEffect(() => {
    if (isDemoMode || !supabase) {
      const session = LS.get<{ username: string } | null>('admin_session', null);
      if (session) { setIsAdmin(true); setAdminLabel(session.username); }
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setIsAdmin(true);
        setAdminLabel(data.session.user.email ?? 'Owner');
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsAdmin(!!session?.user);
      setAdminLabel(session?.user?.email ?? '');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (isAdmin) refreshAdmin(); }, [isAdmin, refreshAdmin]);

  const addToCart = (item: MenuItem) =>
    setCart((c) => {
      const found = c.find((l) => l.item.id === item.id);
      return found
        ? c.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { item, qty: 1 }];
    });
  const setQty = (id: string, qty: number) =>
    setCart((c) => c.map((l) => (l.item.id === id ? { ...l, qty } : l)).filter((l) => l.qty > 0));
  const clearCart = () => setCart([]);
  const cartCount = cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = cart.reduce((n, l) => n + l.qty * l.item.price, 0);

  const placeOrder: Store['placeOrder'] = async (f) => {
    const ref = orderRef();
    const order: Order = {
      id: uid(), ref, ...f,
      items: cart.map((l) => ({ name: l.item.name, price: l.item.price, qty: l.qty })),
      total: cartTotal, status: 'new', created_at: new Date().toISOString(),
    };
    if (isDemoMode || !supabase) {
      LS.set('orders', [order, ...LS.get<Order[]>('orders', [])]);
    } else {
      const { id: _id, created_at: _c, ...row } = order;
      const { error } = await supabase.from('orders').insert(row);
      if (error) throw new Error(error.message);
    }
    clearCart();
    if (isAdmin) refreshAdmin();
    return ref;
  };

  const submitReservation: Store['submitReservation'] = async (f) => {
    const row: Reservation = { ...f, id: uid(), status: 'new', created_at: new Date().toISOString() };
    if (isDemoMode || !supabase) {
      LS.set('reservations', [row, ...LS.get<Reservation[]>('reservations', [])]);
    } else {
      const { id: _id, created_at: _c, ...insert } = row;
      const { error } = await supabase.from('reservations').insert(insert);
      if (error) throw new Error(error.message);
    }
    if (isAdmin) refreshAdmin();
  };

  const submitEnquiry: Store['submitEnquiry'] = async (f) => {
    const row: Enquiry = { ...f, id: uid(), status: 'new', created_at: new Date().toISOString() };
    if (isDemoMode || !supabase) {
      LS.set('enquiries', [row, ...LS.get<Enquiry[]>('enquiries', [])]);
    } else {
      const { id: _id, created_at: _c, ...insert } = row;
      const { error } = await supabase.from('enquiries').insert(insert);
      if (error) throw new Error(error.message);
    }
    if (isAdmin) refreshAdmin();
  };

  const submitReview: Store['submitReview'] = async (f) => {
    // Reviews are always held as "pending" until the owner approves them.
    const row: Review = { ...f, id: uid(), status: 'pending', created_at: new Date().toISOString() };
    if (isDemoMode || !supabase) {
      LS.set('reviews', [row, ...LS.get<Review[]>('reviews', seedReviews)]);
    } else {
      const { id: _id, created_at: _c, ...insert } = row;
      const { error } = await supabase.from('reviews').insert(insert);
      if (error) throw new Error(error.message);
    }
    if (isAdmin) refreshAdmin();
  };

  const demoSetup: Store['demoSetup'] = async (username, password) => {
    if (!isDemoMode) throw new Error('Demo setup is only for demo mode.');
    if (username.trim().length < 3) throw new Error('Choose a username of at least 3 characters.');
    if (password.length < 6) throw new Error('Choose a password of at least 6 characters.');
    LS.set('admin_account', { username: username.trim(), hash: demoHash(password) });
    LS.set('admin_session', { username: username.trim() });
    setDemoHasAccount(true);
    setIsAdmin(true);
    setAdminLabel(username.trim());
  };

  const login: Store['login'] = async (identifier, password) => {
    if (isDemoMode || !supabase) {
      const acct = LS.get<{ username: string; hash: string } | null>('admin_account', null);
      if (!acct) throw new Error('No demo owner account yet — create one first.');
      if (acct.username !== identifier.trim() || acct.hash !== demoHash(password)) {
        throw new Error('Wrong username or password.');
      }
      LS.set('admin_session', { username: acct.username });
      setIsAdmin(true);
      setAdminLabel(acct.username);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: identifier.trim(), password,
    });
    if (error) throw new Error(error.message);
  };

  const logout = async () => {
    if (isDemoMode || !supabase) {
      localStorage.removeItem('pc_admin_session');
    } else {
      await supabase.auth.signOut();
    }
    setIsAdmin(false);
    setAdminLabel('');
    setAdminData(emptyAdmin);
    loadPublic();
  };

  const setRowStatus: Store['setRowStatus'] = async (table, id, status) => {
    if (isDemoMode || !supabase) {
      const rows = LS.get<Record<string, unknown>[]>(table, table === 'reviews' ? (seedReviews as unknown as Record<string, unknown>[]) : []);
      LS.set(table, rows.map((r) => (r.id === id ? { ...r, status } : r)));
    } else {
      const { error } = await supabase.from(table).update({ status }).eq('id', id);
      if (error) throw new Error(error.message);
    }
    await refreshAdmin();
    if (table === 'reviews') loadPublic();
  };

  const deleteRow: Store['deleteRow'] = async (table, id) => {
    if (isDemoMode || !supabase) {
      if (table === 'menu_items') {
        const next = LS.get<MenuItem[]>('menu', seedMenu).filter((m) => m.id !== id);
        LS.set('menu', next); setMenu(next);
      } else {
        const rows = LS.get<Record<string, unknown>[]>(table, table === 'reviews' ? (seedReviews as unknown as Record<string, unknown>[]) : []);
        LS.set(table, rows.filter((r) => r.id !== id));
      }
    } else {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw new Error(error.message);
    }
    await refreshAdmin();
    loadPublic();
  };

  const saveMenuItem: Store['saveMenuItem'] = async (item) => {
    if (isDemoMode || !supabase) {
      const rows = LS.get<MenuItem[]>('menu', seedMenu);
      const next = rows.some((m) => m.id === item.id)
        ? rows.map((m) => (m.id === item.id ? item : m))
        : [...rows, item];
      LS.set('menu', next); setMenu(next);
    } else {
      const isNew = item.id.startsWith('new-');
      const { id, ...row } = item;
      const { error } = isNew
        ? await supabase.from('menu_items').insert(row)
        : await supabase.from('menu_items').update(row).eq('id', id);
      if (error) throw new Error(error.message);
    }
    await refreshAdmin();
  };

  const saveSettings: Store['saveSettings'] = async (s) => {
    if (isDemoMode || !supabase) {
      LS.set('settings', s); setSettings(s);
    } else {
      const { error } = await supabase.from('settings').upsert({ id: 1, ...s });
      if (error) throw new Error(error.message);
      setSettings(s);
    }
  };

  const value = useMemo<Store>(() => ({
    demoMode: isDemoMode, loading, menu, reviews, settings,
    cart, cartOpen, setCartOpen, addToCart, setQty, clearCart, cartCount, cartTotal,
    placeOrder, submitReservation, submitEnquiry, submitReview,
    isAdmin, adminLabel, demoHasAccount, demoSetup, login, logout,
    adminData, refreshAdmin, setRowStatus, deleteRow, saveMenuItem, saveSettings,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [loading, menu, reviews, settings, cart, cartOpen, isAdmin, adminLabel, demoHasAccount, adminData]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
