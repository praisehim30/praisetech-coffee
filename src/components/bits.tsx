import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../lib/seed';
import { useStore } from '../lib/store';
import type { MenuItem } from '../lib/types';

export const toast = (msg: string) =>
  window.dispatchEvent(new CustomEvent('pc-toast', { detail: msg }));

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }),
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setVal(to); return; }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / 1400);
        setVal(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" aria-label={`${n} out of 5 stars`}>
    {'★★★★★'.slice(0, n)}<span className="stars-dim">{'★★★★★'.slice(n)}</span>
  </span>
);

export function ProductCard({ item }: { item: MenuItem }) {
  const { addToCart, setCartOpen } = useStore();
  const ref = useRef<HTMLElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };

  return (
    <article className="card tilt" ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="card-img">
        <img src={item.image_url} alt={item.name} loading="lazy" />
        {item.badge && <span className="badge">{item.badge}</span>}
        <span className="price-chip">{money(item.price)}</span>
      </div>
      <div className="card-body">
        <p className="card-cat">{item.category}</p>
        <h3>{item.name}</h3>
        <p className="card-desc">{item.description}</p>
        <div className="card-foot">
          <span className="price">{money(item.price)}</span>
          <button className="btn btn-small" onClick={() => {
            addToCart(item);
            toast(`${item.name} added to cart`);
          }}>Add to cart</button>
          <button className="btn btn-ghost btn-small" onClick={() => { addToCart(item); setCartOpen(true); }}>
            Order now
          </button>
        </div>
      </div>
    </article>
  );
}

export const PageHead = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <section className="page-head">
    <p className="eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
    {sub && <p className="page-sub">{sub}</p>}
  </section>
);

export const DemoNotice = () => (
  <p className="demo-notice">
    Demo website with sample menu, prices and reviews — ready to rebrand for a real café.
    No online payment is taken. <Link to="/visit">Order for pickup</Link> to test the flow.
  </p>
);
