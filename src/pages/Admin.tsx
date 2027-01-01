import { useState, type FormEvent } from 'react';
import { Stars, toast } from '../components/bits';
import { CATEGORIES, money } from '../lib/seed';
import { useStore } from '../lib/store';
import type { MenuItem, Settings } from '../lib/types';

type Tab = 'orders' | 'reservations' | 'enquiries' | 'reviews' | 'menu' | 'settings';

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function Admin() {
  const s = useStore();
  const [tab, setTab] = useState<Tab>('orders');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!s.isAdmin) {
    const setupMode = s.demoMode && !s.demoHasAccount;
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true); setError('');
      try {
        if (setupMode) await s.demoSetup(identifier, password);
        else await s.login(identifier, password);
        toast(setupMode ? 'Demo owner account created — welcome!' : 'Welcome back!');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign in failed');
      } finally { setBusy(false); }
    };
    return (
      <div className="wrap narrow section">
        <div className="panel auth-panel">
          <p className="eyebrow">Owner backend</p>
          <h1>{setupMode ? 'Create your owner login' : 'Owner sign in'}</h1>
          {s.demoMode ? (
            <p className="muted">
              <strong>Demo mode:</strong> {setupMode
                ? 'choose a username and password for this showcase backend. They are stored only in this browser — this is not real security.'
                : 'sign in with the demo username and password you created in this browser.'}
              {' '}Connect Supabase (see README) for the real, secure owner login.
            </p>
          ) : (
            <p className="muted">
              Sign in with the owner email and password you created in Supabase.
              Public sign-ups should stay disabled so only you can get in.
            </p>
          )}
          <form className="form" onSubmit={onSubmit}>
            <label>{s.demoMode ? 'Username' : 'Email'}
              <input required value={identifier} autoComplete="username"
                type={s.demoMode ? 'text' : 'email'}
                onChange={(e) => setIdentifier(e.target.value)} />
            </label>
            <label>Password
              <input required type="password" value={password}
                autoComplete={setupMode ? 'new-password' : 'current-password'}
                onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-big btn-block" disabled={busy}>
              {busy ? 'Please wait…' : setupMode ? 'Create owner login' : 'Sign in'}
            </button>
          </form>
          <p className="muted small">
            Never share your owner password in chat or commit it to GitHub.
          </p>
        </div>
      </div>
    );
  }

  const { orders, reservations, enquiries, reviews } = s.adminData;
  const pendingReviews = reviews.filter((r) => r.status === 'pending').length;
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'orders', label: 'Orders', count: orders.length },
    { id: 'reservations', label: 'Reservations', count: reservations.length },
    { id: 'enquiries', label: 'Enquiries', count: enquiries.length },
    { id: 'reviews', label: 'Reviews', count: pendingReviews || undefined },
    { id: 'menu', label: 'Menu & prices' },
    { id: 'settings', label: 'Business details' },
  ];

  const act = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); toast(ok); }
    catch (err) { toast(err instanceof Error ? err.message : 'Something went wrong'); }
  };

  return (
    <div className="wrap section">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Owner backend {s.demoMode && '· demo mode'}</p>
          <h1>Welcome, {s.adminLabel}</h1>
          <p className="muted">
            {s.demoMode
              ? 'Demo data lives only in this browser. Connect Supabase so real customer orders land here.'
              : 'Live backend connected via Supabase.'}
          </p>
        </div>
        <div className="admin-head-actions">
          <button className="btn btn-ghost" onClick={() => act(s.refreshAdmin, 'Refreshed')}>Refresh</button>
          <button className="btn" onClick={() => act(s.logout, 'Signed out')}>Sign out</button>
        </div>
      </div>

      <div className="chips" role="tablist" aria-label="Backend sections">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id}
            className={`chip ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}{t.count !== undefined ? ` (${t.count})` : ''}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="admin-list">
          {orders.length === 0 && <p className="muted">No orders yet. Place a test order from the menu to see it land here.</p>}
          {orders.map((o) => (
            <article className="admin-row" key={o.id}>
              <div>
                <strong>{o.ref}</strong> · {o.customer_name} · {o.phone}
                {o.email && <> · {o.email}</>}
                <div className="muted small">
                  {fmtDate(o.created_at)} · pickup {o.pickup_time || '—'} · status: {o.status}
                  {o.notes && <> · “{o.notes}”</>}
                </div>
                <div>{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</div>
              </div>
              <div className="admin-row-side">
                <strong>{money(o.total)}</strong>
                <select value={o.status} aria-label={`Status for order ${o.ref}`}
                  onChange={(e) => act(() => s.setRowStatus('orders', o.id, e.target.value), 'Order updated')}>
                  {['new', 'preparing', 'ready', 'collected', 'cancelled'].map((v) => <option key={v}>{v}</option>)}
                </select>
                <button className="btn btn-ghost btn-small"
                  onClick={() => act(() => s.deleteRow('orders', o.id), 'Order deleted')}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'reservations' && (
        <div className="admin-list">
          {reservations.length === 0 && <p className="muted">No reservations yet.</p>}
          {reservations.map((r) => (
            <article className="admin-row" key={r.id}>
              <div>
                <strong>{r.name}</strong> · {r.phone}{r.email && <> · {r.email}</>}
                <div className="muted small">
                  {r.date} at {r.time} · {r.guests} guest(s) · status: {r.status}
                  {r.notes && <> · “{r.notes}”</>}
                </div>
              </div>
              <div className="admin-row-side">
                <select value={r.status} aria-label={`Status for reservation by ${r.name}`}
                  onChange={(e) => act(() => s.setRowStatus('reservations', r.id, e.target.value), 'Reservation updated')}>
                  {['new', 'confirmed', 'seated', 'cancelled'].map((v) => <option key={v}>{v}</option>)}
                </select>
                <button className="btn btn-ghost btn-small"
                  onClick={() => act(() => s.deleteRow('reservations', r.id), 'Reservation deleted')}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="admin-list">
          {enquiries.length === 0 && <p className="muted">No enquiries yet.</p>}
          {enquiries.map((e) => (
            <article className="admin-row" key={e.id}>
              <div>
                <strong>{e.subject}</strong> — {e.name} · {e.email}{e.phone && <> · {e.phone}</>}
                <div className="muted small">{fmtDate(e.created_at)} · status: {e.status}</div>
                <p>{e.message}</p>
              </div>
              <div className="admin-row-side">
                <select value={e.status} aria-label={`Status for enquiry ${e.subject}`}
                  onChange={(ev) => act(() => s.setRowStatus('enquiries', e.id, ev.target.value), 'Enquiry updated')}>
                  {['new', 'replied', 'closed'].map((v) => <option key={v}>{v}</option>)}
                </select>
                <button className="btn btn-ghost btn-small"
                  onClick={() => act(() => s.deleteRow('enquiries', e.id), 'Enquiry deleted')}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="admin-list">
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
          {reviews.map((r) => (
            <article className="admin-row" key={r.id}>
              <div>
                <Stars n={r.rating} /> <strong>{r.name}</strong>{' '}
                <span className={`status-pill status-${r.status}`}>{r.status}</span>
                <p>“{r.body}”</p>
                <div className="muted small">{fmtDate(r.created_at)}</div>
              </div>
              <div className="admin-row-side">
                {r.status !== 'approved' && (
                  <button className="btn btn-small"
                    onClick={() => act(() => s.setRowStatus('reviews', r.id, 'approved'), 'Review approved — now public')}>
                    Approve
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button className="btn btn-ghost btn-small"
                    onClick={() => act(() => s.setRowStatus('reviews', r.id, 'rejected'), 'Review rejected')}>
                    Reject
                  </button>
                )}
                <button className="btn btn-ghost btn-small"
                  onClick={() => act(() => s.deleteRow('reviews', r.id), 'Review deleted')}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'menu' && <MenuAdmin />}
      {tab === 'settings' && <SettingsAdmin />}
    </div>
  );
}

function MenuAdmin() {
  const s = useStore();
  const blank: MenuItem = {
    id: `new-${Date.now()}`, name: '', description: '', category: 'Hot Coffee',
    price: 5, image_url: '', badge: '', available: true,
    sort_order: s.menu.length + 1,
  };
  const [draft, setDraft] = useState<MenuItem | null>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    try {
      await s.saveMenuItem({ ...draft, price: Number(draft.price) || 0 });
      toast('Menu item saved');
      setDraft(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save');
    }
  };

  return (
    <div>
      <div className="admin-list">
        {s.menu.map((m) => (
          <article className="admin-row" key={m.id}>
            <div className="admin-menu-main">
              {m.image_url && <img src={m.image_url} alt="" className="admin-thumb" />}
              <div>
                <strong>{m.name}</strong> · {money(m.price)} · {m.category}
                {!m.available && <span className="status-pill status-rejected">hidden</span>}
                <div className="muted small">{m.description}</div>
              </div>
            </div>
            <div className="admin-row-side">
              <button className="btn btn-ghost btn-small" onClick={() => setDraft({ ...m })}>Edit</button>
              <button className="btn btn-ghost btn-small"
                onClick={async () => {
                  try { await s.deleteRow('menu_items', m.id); toast('Menu item deleted'); }
                  catch (err) { toast(err instanceof Error ? err.message : 'Delete failed'); }
                }}>Delete</button>
            </div>
          </article>
        ))}
      </div>

      {draft ? (
        <form className="panel form section" onSubmit={save}>
          <h2>{draft.id.startsWith('new-') ? 'Add menu item' : `Edit ${draft.name}`}</h2>
          <div className="form-row">
            <label>Name<input required value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Price ($)<input required type="number" step="0.01" min="0" value={draft.price}
              onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} /></label>
            <label>Category
              <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <label>Description<textarea rows={2} value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
          <div className="form-row">
            <label>Image URL<input value={draft.image_url} placeholder="https://…"
              onChange={(e) => setDraft({ ...draft, image_url: e.target.value })} /></label>
            <label>Badge (optional)<input value={draft.badge} placeholder="Best seller"
              onChange={(e) => setDraft({ ...draft, badge: e.target.value })} /></label>
            <label>Sort order<input type="number" value={draft.sort_order}
              onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></label>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={draft.available}
              onChange={(e) => setDraft({ ...draft, available: e.target.checked })} />
            Available on the public menu
          </label>
          <div className="cta-row">
            <button className="btn">Save item</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <button className="btn section" onClick={() => setDraft(blank)}>+ Add menu item</button>
      )}
    </div>
  );
}

function SettingsAdmin() {
  const s = useStore();
  const [draft, setDraft] = useState<Settings>(s.settings);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    try { await s.saveSettings(draft); toast('Business details saved'); }
    catch (err) { toast(err instanceof Error ? err.message : 'Could not save'); }
  };
  const field = (label: string, key: keyof Settings) => (
    <label>{label}
      <input value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
    </label>
  );
  return (
    <form className="panel form narrow" onSubmit={save}>
      <h2>Business details</h2>
      <p className="muted">These appear in the footer and on the Visit page. Rebrand here for a real café client.</p>
      {field('Business name', 'business_name')}
      {field('Tagline', 'tagline')}
      <div className="form-row">
        {field('Phone / WhatsApp', 'phone')}
        {field('Email', 'email')}
      </div>
      {field('Address', 'address')}
      {field('Opening hours', 'hours')}
      <button className="btn btn-big">Save details</button>
    </form>
  );
}
