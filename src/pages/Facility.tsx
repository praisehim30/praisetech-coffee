import { Link } from 'react-router-dom';
import { DemoNotice, PageHead, Reveal } from '../components/bits';

const img = (id: string, w = 1100) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const AMENITIES = [
  { title: 'Fast wifi & sockets', body: 'Work-friendly tables with power at nearly every seat and wifi that keeps up with video calls.' },
  { title: 'Roastery corner', body: 'Watch the weekly roast, smell the beans, and take a fresh bag home with tasting notes.' },
  { title: 'Quiet lounge', body: 'Soft seating and low music for reading, meetings and slow Sunday mornings.' },
  { title: 'Outdoor terrace', body: 'Shaded tables for fresh air, people-watching and golden-hour coffee.' },
  { title: 'Group tables', body: 'Book ahead for team breakfasts, study groups and small celebrations.' },
  { title: 'Pickup counter', body: 'Order on this website and your cup is labelled and waiting — no queue.' },
];

const STEPS = [
  { n: '01', title: 'Sourced', body: 'We buy from farms we can name, paying fairly for beans with real character.' },
  { n: '02', title: 'Roasted', body: 'Small batches, roasted in-house every week so nothing sits stale on a shelf.' },
  { n: '03', title: 'Brewed', body: 'Dialled-in espresso, careful milk, and baristas who taste every new batch.' },
  { n: '04', title: 'Served', body: 'In a ceramic cup if you are staying, or a branded takeaway cup if you are flying.' },
];

export default function Facility() {
  return (
    <div className="wrap">
      <PageHead eyebrow="Facility" title="A café built for good mornings"
        sub="Warm wood, soft light, the smell of fresh roast — and everything you need to work, meet or simply slow down." />

      <Reveal>
        <div className="gallery">
          <img className="g-main" src={img('photo-1554118811-1e0d58224f24', 1400)} alt="Praisetech Coffee café interior with warm lighting" loading="lazy" />
          <img src={img('photo-1501339847302-ac426a4a7cbb', 800)} alt="Customers enjoying coffee at wooden tables" loading="lazy" />
          <img src={img('photo-1521017432531-fbd92d768814', 800)} alt="Friends talking over coffee in the lounge" loading="lazy" />
          <img src={img('photo-1453614512568-c4024d13c247', 800)} alt="Window seats looking onto the street" loading="lazy" />
          <img src={img('photo-1497935586351-b67a49e012bf', 800)} alt="Laptop and coffee on a work table" loading="lazy" />
        </div>
        <p className="muted small center">Sample photography for this demo — swap in real café photos when rebranding.</p>
      </Reveal>

      <section className="section">
        <Reveal><h2 className="center">Everything you need, under one roof</h2></Reveal>
        <div className="grid amenities">
          {AMENITIES.map((a, i) => (
            <Reveal key={a.title} delay={(i % 3) * 90}>
              <article className="amenity">
                <span className="amenity-dot" aria-hidden="true" />
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal>
          <p className="eyebrow center">How we brew</p>
          <h2 className="center">From garden to cup</h2>
        </Reveal>
        <div className="grid steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 90}>
              <article className="step">
                <span className="step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <div className="center cta-row">
            <Link to="/visit" className="btn btn-big">Book a table</Link>
            <Link to="/products" className="btn btn-ghost btn-big">See the menu</Link>
          </div>
        </Reveal>
      </section>

      <DemoNotice />
    </div>
  );
}
