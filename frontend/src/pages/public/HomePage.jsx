import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import EventItem from '../../components/EventItem';
import { useAuth } from '../../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/events'), api.get('/clubs')])
      .then(([e, c]) => {
        setEvents(e.events.slice(0, 6));
        setClubs(c.clubs);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="container hero">
        <div>
          <span className="eyebrow">ESEN · Université de La Manouba</span>
          <h1>Tous les clubs et événements de l'ESEN, au même endroit.</h1>
          <p>
            Découvrez les activités des clubs de l'École Supérieure de l'Économie Numérique,
            inscrivez-vous en un clic et recevez vos confirmations et rappels — fini le
            recherche sur dix pages Facebook.
          </p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn-primary">Voir les événements</Link>
            <Link to="/clubs" className="btn btn-ghost">Découvrir les clubs</Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          {events.slice(0, 4).map((e) => (
            <div className="mini-row" key={e.id}>
              <span className="mini-date">{new Date(e.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
              <span>{e.title}</span>
            </div>
          ))}
          {events.length === 0 && !loading && (
            <div className="mini-row">Aucun événement programmé pour le moment.</div>
          )}
        </div>
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Prochains événements</h2>
          <Link to="/events" style={{ fontSize: 14, fontWeight: 600 }}>Tout voir →</Link>
        </div>
        {loading ? (
          <div className="empty">Chargement…</div>
        ) : events.length === 0 ? (
          <div className="empty">
            Aucun événement à venir pour l'instant. Les clubs publieront bientôt leurs activités ici.
          </div>
        ) : (
          <div className="ledger">
            {events.map((e) => <EventItem key={e.id} event={e} />)}
          </div>
        )}
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Les clubs de l'ESEN</h2>
          <Link to="/clubs" style={{ fontSize: 14, fontWeight: 600 }}>Tous les clubs →</Link>
        </div>
        <div className="club-grid" style={{ marginBottom: 'var(--s-6)' }}>
          {clubs.slice(0, 4).map((c) => (
            <Link to={`/clubs/${c.id}`} key={c.id} style={{ color: 'inherit', textDecoration: 'none' }}>
              <div className="club-tile">
                <div className="club-tile-head">
                  <div className="club-logo">
                    {c.logo ? <img src={`/uploads/${c.logo}`} alt={c.name} /> : c.name.charAt(0)}
                  </div>
                  <h3>{c.name}</h3>
                </div>
                <p>{c.description || 'Présentation du club à venir.'}</p>
                <div className="club-tile-foot">
                  <span style={{ fontSize: 13, color: 'var(--ink-faint)' }}>
                    {c.follower_count} membre{c.follower_count > 1 ? 's' : ''} suivant{c.follower_count > 1 ? 'ent' : ''}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--esen-blue)' }}>Voir le club →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {!user && (
          <div className="empty" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', gap: 16, flexWrap: 'wrap' }}>
            <span>Créez votre compte ESEN pour vous inscrire aux événements et suivre vos clubs.</span>
            <Link to="/register" className="btn btn-primary" style={{ flexShrink: 0 }}>Créer mon compte</Link>
          </div>
        )}
      </section>
    </>
  );
}
