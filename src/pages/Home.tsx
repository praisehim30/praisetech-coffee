import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';

const Hero3D = lazy(() => import('../components/Hero3D'));
import { Counter, DemoNotice, ProductCard, Reveal, Stars } from '../components/bits';
import { useStore } from '../lib/store';

const img = (id: string, w = 1100) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export default function Home() {
  const { menu, reviews, settings } = useStore();
  const best = menu.filter((m) => m.badge === 'Best seller' || m.sort_order <= 2).slice(0, 4);
  const featured = best.length ? best : menu.slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="hero-beans" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-visual">
            <Suspense fallback={<div className="hero3d hero3d-loading" aria-hidden="true" />}>
              <Hero3D />
            </Suspense>
            <div className="hero-badge" aria-label="Coffee starting at 7 dollars 99">
              <span>Start At</span>
              <strong>$7.99</strong>
            </div>
            <p className="hero-hint">Drag the cups — they move in 3D</p>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">Praisetech Coffee · Freshly brewed daily</p>
            <h1>Enjoy Your<br />Morning Coffee</h1>
            <p className="hero-sub">
              Boost your productivity and build your mood with a glass of coffee in the
              morning — 100% natural, from garden to cup.
            </p>
            <div className="hero-ctas">
              <Link to="/products" className="btn btn-big">
                Order Now <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link to="/facility" className="btn btn-ghost btn-big">Visit the café</Link>
            </div>
            <div className="stats" aria-label="Café statistics (sample demo figures)">
              <div><strong><Counter to={1} suffix="K+" /></strong><span>Reviews</span></div>
              <div><strong><Counter to={3} suffix="k+" /></strong><span>Best Sell</span></div>
              <div><strong><Counter to={150} suffix="+" /></strong><span>Menu</span></div>
            </div>
          </div>
        </div>
        <div className="hero-wave" aria-hidden="true" />
      </section>

      <section className="wrap section">
        <Reveal>
          <div className="section-head">
            <div>
              <p className="eyebrow">Customer favourites</p>
              <h2>Best sellers, ready for pickup</h2>
            </div>
            <Link to="/products" className="text-link">See the full menu →</Link>
          </div>
        </Reveal>
        <div className="grid cards">
          {featured.map((item, i) => (
            <Reveal key={item.id} delay={i * 90}><ProductCard item={item} /></Reveal>
          ))}
        </div>
      </section>

      <section className="story-band">
        <div className="wrap story-grid">
          <Reveal>
            <div className="story-imgs">
              <img className="story-main" src={img('photo-1442512595331-e89e73853f31')} alt="Barista pouring latte art at Praisetech Coffee" loading="lazy" />
              <img className="story-small" src={img('photo-1447933601403-0c6688de566e', 700)} alt="Fresh roasted coffee beans" loading="lazy" />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="eyebrow light">Our story</p>
            <h2>From garden to cup, every single morning</h2>
            <p>
              Praisetech Coffee started with one belief: a great morning changes the whole day.
              We roast in small batches, brew to order, and keep the space warm, bright and
              made for lingering — whether you are grabbing a cup on the go or settling in
              with your laptop.
            </p>
            <ul className="ticks">
              <li>Beans roasted in-house every week</li>
              <li>Order ahead online, skip the queue</li>
              <li>Fast wifi, plenty of sockets, calm corners</li>
              <li>Tables you can book in under a minute</li>
            </ul>
            <Link to="/facility" className="btn btn-gold">Explore the facility</Link>
          </Reveal>
        </div>
      </section>

      <section className="wrap section">
        <Reveal>
          <div className="section-head">
            <div>
              <p className="eyebrow">Kind words</p>
              <h2>What our customers say</h2>
            </div>
            <Link to="/reviews" className="text-link">Read all reviews →</Link>
          </div>
        </Reveal>
        <div className="grid reviews-grid">
          {reviews.slice(0, 3).map((r, i) => (
            <Reveal key={r.id} delay={i * 90}>
              <blockquote className="review-card">
                <Stars n={r.rating} />
                <p>“{r.body}”</p>
                <footer>— {r.name} <span className="muted">(sample review)</span></footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <Reveal>
          <div className="visit-strip">
            <div>
              <p className="eyebrow light">Visit &amp; order</p>
              <h2>Your table — and your coffee — are waiting</h2>
              <p>{settings.address}<br />{settings.hours}</p>
            </div>
            <div className="visit-strip-ctas">
              <Link to="/visit" className="btn btn-gold btn-big">Book a table</Link>
              <Link to="/products" className="btn btn-outline-light btn-big">Order for pickup</Link>
            </div>
          </div>
        </Reveal>
        <DemoNotice />
      </section>
    </>
  );
}
