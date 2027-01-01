import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { money } from '../lib/seed';
import { useStore } from '../lib/store';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/facility', label: 'Facility' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/visit', label: 'Visit & Order' },
];

export const Logo = ({ light = false }: { light?: boolean }) => (
  <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="Praisetech Coffee home">
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="34" height="34">
        <circle cx="24" cy="24" r="22" fill="#3b2314" />
        <circle cx="24" cy="24" r="17.5" fill="none" stroke="#e8b34b" strokeWidth="1.6" strokeDasharray="2.5 4" />
        <text x="24" y="32" textAnchor="middle" fontFamily="Georgia, serif" fontSize="21" fill="#f7ead2">P</text>
      </svg>
    </span>
    <span className="logo-text">Praisetech <em>Coffee</em></span>
  </Link>
);

export default function Layout({ children }: { children: ReactNode }) {
  const { cart, cartCount, cartTotal, cartOpen, setCartOpen, setQty, settings, demoMode } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setMenuOpen(false); window.scrollTo({ top: 0 }); }, [location.pathname]);

  useEffect(() => {
    let timer = 0;
    const onToast = (e: Event) => {
      setToastMsg((e as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setToastMsg(''), 2600);
    };
    window.addEventListener('pc-toast', onToast);
    return () => { window.removeEventListener('pc-toast', onToast); window.clearTimeout(timer); };
  }, []);

  return (
    <div className="shell">
      {demoMode && (
        <div className="demo-bar">
          Showcase demo mode — sample data, saved only in this browser. Connect Supabase for the real backend (see README).
        </div>
      )}
      <header className="header">
        <div className="wrap header-in">
          <Logo />
          <nav className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-btn" aria-label="Search the menu"
              onClick={() => navigate('/products?focus=search')}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
            <button className="icon-btn cart-btn" aria-label={`Open cart, ${cartCount} items`}
              onClick={() => setCartOpen(true)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6" /><circle cx="10" cy="21" r="1" fill="currentColor" /><circle cx="18" cy="21" r="1" fill="currentColor" /></svg>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </button>
            <Link to="/admin" className="btn btn-small signin-btn">Sign in</Link>
            <button className="icon-btn burger" aria-label="Toggle menu" aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
      </header>

      <main key={location.pathname} className="page-enter">{children}</main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <Logo light />
            <p className="footer-tag">{settings.tagline}. Boost your productivity and build your mood with a glass of coffee in the morning — 100% natural, freshly brewed.</p>
          </div>
          <div>
            <h4>Explore</h4>
            {NAV.map((n) => <Link key={n.to} to={n.to} className="footer-link">{n.label}</Link>)}
            <Link to="/admin" className="footer-link">Owner sign in</Link>
          </div>
          <div>
            <h4>Visit us</h4>
            <p>{settings.address}</p>
            <p>{settings.hours}</p>
          </div>
          <div>
            <h4>Contact</h4>
            <p>{settings.phone}</p>
            <p>{settings.email}</p>
            <Link to="/visit" className="btn btn-gold btn-small">Order for pickup</Link>
          </div>
        </div>
        <div className="wrap footer-base">
          <span>© {new Date().getFullYear()} {settings.business_name}. Demo website — sample content, ready to rebrand for a real café.</span>
        </div>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="drawer" role="dialog" aria-label="Your cart" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>Your cart</h2>
              <button className="icon-btn" aria-label="Close cart" onClick={() => setCartOpen(false)}>✕</button>
            </div>
            {cart.length === 0 ? (
              <div className="empty">
                <p>Your cart is empty.</p>
                <Link to="/products" className="btn" onClick={() => setCartOpen(false)}>Browse the menu</Link>
              </div>
            ) : (
              <>
                <ul className="cart-lines">
                  {cart.map((l) => (
                    <li key={l.item.id}>
                      <img src={l.item.image_url} alt="" />
                      <div className="cart-line-main">
                        <strong>{l.item.name}</strong>
                        <span>{money(l.item.price)} each</span>
                        <div className="qty">
                          <button aria-label={`Remove one ${l.item.name}`} onClick={() => setQty(l.item.id, l.qty - 1)}>−</button>
                          <span>{l.qty}</span>
                          <button aria-label={`Add one ${l.item.name}`} onClick={() => setQty(l.item.id, l.qty + 1)}>+</button>
                        </div>
                      </div>
                      <strong>{money(l.item.price * l.qty)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="cart-total"><span>Total</span><strong>{money(cartTotal)}</strong></div>
                <p className="muted small">Pay at pickup — no online payment in this demo.</p>
                <Link to="/visit#checkout" className="btn btn-block" onClick={() => setCartOpen(false)}>
                  Checkout for pickup
                </Link>
              </>
            )}
          </aside>
        </div>
      )}

      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  );
}
