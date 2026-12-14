
import React, { useState as S } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';

const api = import.meta.env.PROD
  ? 'https://roamora-ai-backend.onrender.com'
  : 'http://localhost:8000';

const db =
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY
    ? createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      )
    : null;

const initial = {
  destination: 'Goa, India',
  start: '',
  days: 3,
  budget: 15000,
  group: 'Friends',
  size: 2,
  pace: 'Balanced',
  interests: ['Nature', 'Food']
};

const interests = [
  'Nature',
  'Food',
  'Culture',
  'Adventure',
  'Shopping',
  'Relaxation'
];

function App() {
  const [f, F] = S(initial);
  const [trip, T] = S(null);
  const [busy, B] = S(false);
  const [err, E] = S('');
  const [saved, U] = S(() => {
    try {
      return JSON.parse(localStorage.getItem('roamora') || '[]');
    } catch {
      return [];
    }
  });

  const [view, V] = S('plan');
  const [email, M] = S('');
  const [session, Q] = S(null);

  React.useEffect(() => {
    if (!db) return;

    db.auth.getSession().then(({ data }) => Q(data.session));

    const { data } = db.auth.onAuthStateChange((_, s) => Q(s));

    return () => data.subscription.unsubscribe();
  }, []);

  const set = (k, v) => F(x => ({ ...x, [k]: v }));

  async function generate(day) {
    B(true);
    E('');

    try {
      const r = await fetch(api + '/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...f,
          day: day ?? null
        })
      });

      if (!r.ok) {
        const errorData = await r.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Generation failed');
      }

      const x = await r.json();

      T(old =>
        day != null && old
          ? {
              ...old,
              days: old.days.map((d, i) =>
                i === day ? x.days[0] : d
              )
            }
          : x
      );

      V('plan');
    } catch (e) {
      E(
        e.message === 'Failed to fetch'
          ? 'Unable to connect to the travel server. Please wait a moment and try again.'
          : e.message
      );
    } finally {
      B(false);
    }
  }

  async function save() {
    const x = {
      ...trip,
      preferences: f,
      id: crypto.randomUUID()
    };

    const list = [x, ...saved];

    U(list);
    localStorage.setItem('roamora', JSON.stringify(list));

    if (db && session) {
      const { error } = await db.from('trips').insert({
        id: x.id,
        user_id: session.user.id,
        content: x
      });

      if (error) E(error.message);
    }

    V('saved');
  }

  function download() {
    const b = new Blob(
      [JSON.stringify({ ...trip, preferences: f }, null, 2)],
      { type: 'application/json' }
    );

    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'roamora-trip.json';
    a.click();

    URL.revokeObjectURL(a.href);
  }

  async function cloud() {
    if (!session || !db) return;

    const { data, error } = await db
      .from('trips')
      .select('content');

    if (error) {
      E(error.message);
    } else {
      U(data.map(x => x.content));
      V('saved');
    }
  }

  return (
    <>
      <header>
        <a
          className="brand"
          href="#"
          onClick={() => V('plan')}
        >
          ✳ roamora<span>AI</span>
        </a>

        <nav>
          <button onClick={() => V('plan')}>
            Explore
          </button>

          <button onClick={() => V('saved')}>
            My journeys ({saved.length})
          </button>

          <button onClick={() => V('account')}>
            Account
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">
            THE WORLD IS YOURS TO EXPLORE
          </div>

          <h1>
            Go somewhere
            <br />
            <em>worth remembering.</em>
          </h1>

          <p>
            Thoughtful journeys, tailored to your pace,
            passions and pocket.
          </p>

          <div className="stamp">
            ✳
            <br />
            MADE FOR
            <br />
            THE CURIOUS
          </div>
        </section>

        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}

        {view === 'account' ? (
          <section className="panel">
            <h2>Your account</h2>

            {!db ? (
              <p>
                Local mode. Configure Supabase to enable
                sign-in and cloud storage.
              </p>
            ) : session ? (
              <>
                <p>{session.user.email}</p>

                <button onClick={cloud}>
                  Load cloud trips
                </button>

                <button onClick={() => db.auth.signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <form
                onSubmit={async e => {
                  e.preventDefault();

                  const { error } =
                    await db.auth.signInWithOtp({ email });

                  E(
                    error
                      ? error.message
                      : 'Check your email for the sign-in link.'
                  );
                }}
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => M(e.target.value)}
                  placeholder="Email address"
                />

                <button className="primary">
                  Send sign-in link
                </button>
              </form>
            )}
          </section>
        ) : view === 'saved' ? (
          <section className="panel">
            <h2>My journeys</h2>

            {!saved.length && <p>No saved trips yet.</p>}

            {saved.map(x => (
              <article className="day" key={x.id}>
                <h3>{x.title}</h3>

                <button
                  onClick={() => {
                    T(x);
                    F(x.preferences);
                    V('plan');
                  }}
                >
                  Open journey →
                </button>

                <button
                  onClick={() => {
                    const a = saved.filter(y => y.id !== x.id);

                    U(a);

                    localStorage.setItem(
                      'roamora',
                      JSON.stringify(a)
                    );

                    if (db && session) {
                      db.from('trips')
                        .delete()
                        .eq('id', x.id)
                        .then(({ error }) => {
                          if (error) E(error.message);
                        });
                    }
                  }}
                >
                  Remove
                </button>
              </article>
            ))}
          </section>
        ) : (
          <div className="layout">
            <form
              className="panel builder"
              onSubmit={e => {
                e.preventDefault();
                generate();
              }}
            >
              <div className="eyebrow">
                01 / YOUR TRAVEL DNA
              </div>

              <h2>Make it yours.</h2>

              <label>
                Where to?
                <input
                  required
                  maxLength="100"
                  value={f.destination}
                  onChange={e =>
                    set('destination', e.target.value)
                  }
                />
              </label>

              <label>
                Departure date (optional)
                <input
                  type="date"
                  value={f.start}
                  onChange={e => set('start', e.target.value)}
                />
              </label>

              <div className="pair">
                <label>
                  Days
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={f.days}
                    onChange={e => set('days', +e.target.value)}
                  />
                </label>

                <label>
                  Total budget (₹)
                  <input
                    type="number"
                    min="100"
                    required
                    value={f.budget}
                    onChange={e =>
                      set('budget', +e.target.value)
                    }
                  />
                </label>
              </div>

              <div className="pair">
                <label>
                  Travel with
                  <select
                    value={f.group}
                    onChange={e => {
                      set('group', e.target.value);
                      set(
                        'size',
                        e.target.value === 'Solo' ? 1 : 2
                      );
                    }}
                  >
                    {['Solo', 'Couple', 'Friends', 'Family'].map(
                      x => <option key={x}>{x}</option>
                    )}
                  </select>
                </label>

                <label>
                  Travellers
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={f.size}
                    onChange={e => set('size', +e.target.value)}
                  />
                </label>
              </div>

              <label>
                Your pace
                <select
                  value={f.pace}
                  onChange={e => set('pace', e.target.value)}
                >
                  {['Relaxed', 'Balanced', 'Packed'].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label>What moves you?</label>

              <div className="chips">
                {interests.map(x => (
                  <button
                    type="button"
                    key={x}
                    className={
                      f.interests.includes(x) ? 'selected' : ''
                    }
                    onClick={() =>
                      set(
                        'interests',
                        f.interests.includes(x)
                          ? f.interests.filter(y => y !== x)
                          : [...f.interests, x]
                      )
                    }
                  >
                    {x}
                  </button>
                ))}
              </div>

              <button className="primary" disabled={busy}>
                {busy
                  ? 'Curating your journey…'
                  : '✳ Create my itinerary'}
              </button>
            </form>

            <section className="results">
              <div className="eyebrow">
                02 / THE JOURNEY
              </div>

              {!trip ? (
                <div className="empty">
                  <div className="compass">✳</div>

                  <h2>Adventure awaits.</h2>

                  <p>
                    Tell us what your dream trip looks like.
                    We'll bring the pieces together.
                  </p>

                  <div className="mini">
                    CURATED EXPERIENCES · FLEXIBLE PLANS ·
                    SMART BUDGETS
                  </div>
                </div>
              ) : (
                <>
                  <div className="resulthead">
                    {trip.image && (
                      <img
                        className="destination"
                        src={trip.image}
                        alt={trip.title}
                      />
                    )}

                    <small>
                      {trip.mode === 'ai'
                        ? 'AI GENERATED'
                        : 'OFFLINE SAMPLE · NOT AI GENERATED'}
                    </small>

                    <h2>{trip.title}</h2>

                    <p>{trip.summary}</p>

                    <div className="budget">
                      ₹
                      {trip.days
                        .reduce(
                          (s, d) => s + Number(d.cost || 0),
                          0
                        )
                        .toLocaleString('en-IN')}

                      <small>
                        {' '}estimated total / ₹
                        {f.budget.toLocaleString('en-IN')} budget
                      </small>
                    </div>

                    <p className="muted">
                      Estimates only. Verify prices, hours
                      and travel routes before booking.
                    </p>

                    <div className="chips">
                      <button onClick={save}>
                        ♡ Save journey
                      </button>

                      <button onClick={download}>
                        ↓ Export
                      </button>

                      <button
                        disabled={busy}
                        onClick={() => generate()}
                      >
                        ↻ Regenerate all
                      </button>
                    </div>
                  </div>

                  {trip.days.map((d, i) => (
                    <article className="day" key={i}>
                      <div className="eyebrow">
                        DAY {i + 1} · ₹{d.cost}
                      </div>

                      <h3>{d.title}</h3>

                      {d.activities.map((a, j) => (
                        <div className="activity" key={j}>
                          <b>{a.time}</b>

                          <textarea
                            aria-label={'Activity ' + (j + 1)}
                            value={a.description}
                            onChange={e =>
                              T(t => ({
                                ...t,
                                days: t.days.map((z, k) =>
                                  k === i
                                    ? {
                                        ...z,
                                        activities:
                                          z.activities.map(
                                            (v, l) =>
                                              l === j
                                                ? {
                                                    ...v,
                                                    description:
                                                      e.target.value
                                                  }
                                                : v
                                          )
                                      }
                                    : z
                                )
                              }))
                            }
                          />
                        </div>
                      ))}

                      <p>
                        <b>Stay:</b> {d.stay}
                      </p>

                      <p>
                        <b>Transport:</b> {d.transport}
                      </p>

                      <button
                        disabled={busy}
                        onClick={() => generate(i)}
                      >
                        ↻ Reimagine this day
                      </button>
                    </article>
                  ))}
                </>
              )}
            </section>
          </div>
        )}
      </main>

      <footer>
        ROAMORA © 2026 · Travel thoughtfully. Explore freely.
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
