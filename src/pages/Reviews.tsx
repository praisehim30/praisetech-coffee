import { useState, type FormEvent } from 'react';
import { DemoNotice, PageHead, Reveal, Stars, toast } from '../components/bits';
import { useStore } from '../lib/store';

export default function Reviews() {
  const { reviews, submitReview } = useStore();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const avg = reviews.length
    ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await submitReview({ name: name.trim(), rating, body: body.trim() });
      setDone(true);
      setName(''); setBody(''); setRating(5);
      toast('Review submitted for approval');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not submit review');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap">
      <PageHead eyebrow="Reviews" title="Loved by morning people"
        sub={`Average rating ${avg} from ${reviews.length} approved reviews shown below (sample reviews in this demo).`} />

      <div className="grid reviews-grid">
        {reviews.map((r, i) => (
          <Reveal key={r.id} delay={(i % 3) * 90}>
            <blockquote className="review-card">
              <Stars n={r.rating} />
              <p>“{r.body}”</p>
              <footer>
                — {r.name}{' '}
                <span className="muted">
                  · {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                </span>
              </footer>
            </blockquote>
          </Reveal>
        ))}
      </div>

      <section className="section narrow">
        <Reveal>
          <div className="panel">
            <h2>Leave a review</h2>
            <p className="muted">
              Reviews are held for owner approval before they appear publicly — try it,
              then sign in as the owner to approve your own review in the backend.
            </p>
            {done ? (
              <div className="success-box" role="status">
                <strong>Thank you!</strong> Your review was submitted and is waiting for
                owner approval. It will appear here once approved.
                <div><button className="btn btn-ghost btn-small" onClick={() => setDone(false)}>
                  Write another
                </button></div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="form">
                <label>Your name
                  <input required value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Adaeze O." autoComplete="name" />
                </label>
                <fieldset className="rating-field">
                  <legend>Your rating</legend>
                  <div className="rating-pick">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" aria-label={`${n} stars`}
                        aria-pressed={rating === n}
                        className={n <= rating ? 'star-on' : 'star-off'}
                        onClick={() => setRating(n)}>★</button>
                    ))}
                    <span className="muted">{rating}/5</span>
                  </div>
                </fieldset>
                <label>Your review
                  <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)}
                    placeholder="How was the coffee, the space, the service?" />
                </label>
                <button className="btn btn-big" disabled={busy}>
                  {busy ? 'Submitting…' : 'Submit review'}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </section>

      <DemoNotice />
    </div>
  );
}
