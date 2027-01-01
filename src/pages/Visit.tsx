import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DemoNotice, PageHead, Reveal, toast } from '../components/bits';
import { money } from '../lib/seed';
import { useStore } from '../lib/store';

export default function Visit() {
  const {
    settings, cart, cartTotal, setQty, placeOrder,
    submitReservation, submitEnquiry, demoMode,
  } = useStore();
  const location = useLocation();

  const [orderForm, setOrderForm] = useState({ customer_name: '', phone: '', email: '', pickup_time: '', notes: '' });
  const [orderRef, setOrderRef] = useState('');
  const [ordering, setOrdering] = useState(false);

  const [res, setRes] = useState({ name: '', phone: '', email: '', date: '', time: '', guests: 2, notes: '' });
  const [resDone, setResDone] = useState(false);

  const [enq, setEnq] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [enqDone, setEnqDone] = useState(false);

  useEffect(() => {
    if (location.hash === '#checkout') {
      document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const onOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!cart.length) { toast('Your cart is empty — add something tasty first'); return; }
    setOrdering(true);
    try {
      const ref = await placeOrder(orderForm);
      setOrderRef(ref);
      toast(`Order ${ref} placed for pickup`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not place order');
    } finally {
      setOrdering(false);
    }
  };

  const onReserve = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await submitReservation(res);
      setResDone(true);
      toast('Table reservation received');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not reserve');
    }
  };

  const onEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await submitEnquiry(enq);
      setEnqDone(true);
      toast('Message sent — we will reply soon');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not send message');
    }
  };

  return (
    <div className="wrap">
      <PageHead eyebrow="Visit & Order" title="Come say hello"
        sub="Find us, book a table, order ahead for pickup, or send us a message." />

      <div className="grid visit-info">
        <Reveal><article className="info-card"><h3>Address</h3><p>{settings.address}</p></article></Reveal>
        <Reveal delay={90}><article className="info-card"><h3>Opening hours</h3><p>{settings.hours}</p></article></Reveal>
        <Reveal delay={180}><article className="info-card"><h3>Contact</h3><p>{settings.phone}<br />{settings.email}</p></article></Reveal>
      </div>

      <section id="checkout" className="section">
        <Reveal>
          <div className="panel">
            <h2>Pickup checkout</h2>
            {orderRef ? (
              <div className="success-box" role="status">
                <strong>Order confirmed!</strong>
                <p>
                  Your pickup reference is <span className="ref-code">{orderRef}</span>.
                  Show it at the counter and pay on pickup.
                  {demoMode && ' (Demo mode: this order is saved only in this browser — sign in as owner to see it in the backend.)'}
                </p>
                <Link to="/products" className="btn btn-ghost btn-small">Order something else</Link>
              </div>
            ) : cart.length === 0 ? (
              <div className="empty">
                <p>Your cart is empty.</p>
                <Link to="/products" className="btn">Browse the menu</Link>
              </div>
            ) : (
              <div className="checkout-grid">
                <div>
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
                  <div className="cart-total"><span>Total to pay at pickup</span><strong>{money(cartTotal)}</strong></div>
                </div>
                <form className="form" onSubmit={onOrder}>
                  <label>Your name
                    <input required value={orderForm.customer_name} autoComplete="name"
                      onChange={(e) => setOrderForm({ ...orderForm, customer_name: e.target.value })} />
                  </label>
                  <label>Phone / WhatsApp
                    <input required value={orderForm.phone} autoComplete="tel" inputMode="tel"
                      onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} />
                  </label>
                  <label>Email (optional)
                    <input type="email" value={orderForm.email} autoComplete="email"
                      onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })} />
                  </label>
                  <label>Pickup time
                    <input required type="time" value={orderForm.pickup_time}
                      onChange={(e) => setOrderForm({ ...orderForm, pickup_time: e.target.value })} />
                  </label>
                  <label>Notes (optional)
                    <textarea rows={2} value={orderForm.notes} placeholder="Oat milk, extra hot…"
                      onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })} />
                  </label>
                  <button className="btn btn-big btn-block" disabled={ordering}>
                    {ordering ? 'Placing order…' : `Place pickup order · ${money(cartTotal)}`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      <div className="grid two-col section">
        <Reveal>
          <div className="panel">
            <h2>Book a table</h2>
            {resDone ? (
              <div className="success-box" role="status">
                <strong>Table reservation received!</strong>
                <p>We will confirm shortly. {demoMode && '(Demo mode: saved only in this browser.)'}</p>
                <button className="btn btn-ghost btn-small" onClick={() => setResDone(false)}>Book another</button>
              </div>
            ) : (
              <form className="form" onSubmit={onReserve}>
                <label>Your name
                  <input required value={res.name} autoComplete="name"
                    onChange={(e) => setRes({ ...res, name: e.target.value })} />
                </label>
                <label>Phone / WhatsApp
                  <input required value={res.phone} autoComplete="tel" inputMode="tel"
                    onChange={(e) => setRes({ ...res, phone: e.target.value })} />
                </label>
                <label>Email (optional)
                  <input type="email" value={res.email} autoComplete="email"
                    onChange={(e) => setRes({ ...res, email: e.target.value })} />
                </label>
                <div className="form-row">
                  <label>Date
                    <input required type="date" value={res.date}
                      onChange={(e) => setRes({ ...res, date: e.target.value })} />
                  </label>
                  <label>Time
                    <input required type="time" value={res.time}
                      onChange={(e) => setRes({ ...res, time: e.target.value })} />
                  </label>
                  <label>Guests
                    <input required type="number" min={1} max={30} value={res.guests}
                      onChange={(e) => setRes({ ...res, guests: Number(e.target.value) })} />
                  </label>
                </div>
                <label>Notes (optional)
                  <textarea rows={2} value={res.notes} placeholder="Window seat, birthday, laptop corner…"
                    onChange={(e) => setRes({ ...res, notes: e.target.value })} />
                </label>
                <button className="btn btn-big btn-block">Reserve table</button>
              </form>
            )}
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="panel">
            <h2>Send us a message</h2>
            {enqDone ? (
              <div className="success-box" role="status">
                <strong>Message sent!</strong>
                <p>Thanks for reaching out — we will reply soon. {demoMode && '(Demo mode: saved only in this browser.)'}</p>
                <button className="btn btn-ghost btn-small" onClick={() => setEnqDone(false)}>Send another</button>
              </div>
            ) : (
              <form className="form" onSubmit={onEnquiry}>
                <label>Your name
                  <input required value={enq.name} autoComplete="name"
                    onChange={(e) => setEnq({ ...enq, name: e.target.value })} />
                </label>
                <label>Email
                  <input required type="email" value={enq.email} autoComplete="email"
                    onChange={(e) => setEnq({ ...enq, email: e.target.value })} />
                </label>
                <label>Phone (optional)
                  <input value={enq.phone} autoComplete="tel" inputMode="tel"
                    onChange={(e) => setEnq({ ...enq, phone: e.target.value })} />
                </label>
                <label>Subject
                  <input required value={enq.subject} placeholder="Catering, events, wholesale beans…"
                    onChange={(e) => setEnq({ ...enq, subject: e.target.value })} />
                </label>
                <label>Message
                  <textarea required rows={4} value={enq.message}
                    onChange={(e) => setEnq({ ...enq, message: e.target.value })} />
                </label>
                <button className="btn btn-big btn-block">Send message</button>
              </form>
            )}
          </div>
        </Reveal>
      </div>

      <DemoNotice />
    </div>
  );
}
