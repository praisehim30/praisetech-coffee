import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DemoNotice, PageHead, ProductCard, Reveal } from '../components/bits';
import { CATEGORIES } from '../lib/seed';
import { useStore } from '../lib/store';

export default function Products() {
  const { menu, loading } = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('featured');
  const searchRef = useRef<HTMLInputElement>(null);
  const [params] = useSearchParams();

  useEffect(() => {
    if (params.get('focus') === 'search') searchRef.current?.focus();
  }, [params]);

  const items = useMemo(() => {
    let list = menu.filter((m) => m.available);
    if (cat !== 'All') list = list.filter((m) => m.category === cat);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((m) =>
      `${m.name} ${m.description} ${m.category}`.toLowerCase().includes(q));
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [menu, cat, query, sort]);

  return (
    <div className="wrap">
      <PageHead eyebrow="Products" title="The menu"
        sub="Hot coffee, iced favourites, beans to take home and fresh pastries. Add to cart and order ahead for pickup — pay at the counter." />

      <div className="toolbar">
        <label className="search-box">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={searchRef} type="search" placeholder="Search latte, croissant, beans…"
            value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the menu" />
        </label>
        <label className="sort-box">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort menu">
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
      </div>

      <div className="chips" role="tablist" aria-label="Menu categories">
        {CATEGORIES.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c}
            className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="muted center">Brewing the menu…</p>
      ) : items.length === 0 ? (
        <div className="empty">
          <p>Nothing matches “{query}” in {cat}.</p>
          <button className="btn btn-ghost" onClick={() => { setQuery(''); setCat('All'); }}>
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid cards">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={(i % 4) * 70}><ProductCard item={item} /></Reveal>
          ))}
        </div>
      )}

      <DemoNotice />
    </div>
  );
}
