import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CategoryTag, DateChip } from '../../components/EventItem';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notFound, setNotFound] = useState(false);

  function load() {
    api
      .get(`/events/${id}`)
      .then((d) => setEvent(d.event))
      .catch((err) => setNotFound(err.status === 404));
  }

  useEffect(load, [id, user]);

  async function onRegister() {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const d = await api.post(`/events/${id}/register`);
      setMessage('Votre inscription est confirmée. Un email de confirmation vous a été envoyé.');
      load();
    } catch (err) {
      setError(err.message);
      load();
    } finally {
      setBusy(false);
    }
  }

  async function onCancel() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api.delete(`/events/${id}/register`);
      setMessage('Votre inscription a été annulée.');
      load();
    } catch (err) {
      setError(err.message);
      load();
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <div className="container">
        <div className="empty">Événement introuvable. <Link to="/events">Retour aux événements</Link></div>
      </div>
    );
  }

  if (!event) {
    return <div className="container"><div className="empty">Chargement…</div></div>;
  }

  const registered = Number(event.registration_count);
  const left = event.max_capacity - registered;
  const full = left <= 0;

  return (
    <div className="container">
      {event.image && (
        <img
          className="event-poster"
          src={`/uploads/${event.image}`}
          alt={`Affiche — ${event.title}`}
        />
      )}
      <div className="event-hero">
        <div className="event-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <DateChip date={event.date} />
            <CategoryTag category={event.category} />
          </div>
          <h1>{event.title}</h1>
          <p style={{ color: 'var(--ink-soft)' }}>
            Organisé par{' '}
            <Link to={`/clubs/${event.club_id}`} style={{ fontWeight: 600 }}>{event.club_name}</Link>
          </p>

          <div className="event-facts">
            <div className="fact">
              <div className="k">Date</div>
              <div className="v">
                {new Date(event.date + 'T12:00:00').toLocaleDateString('fr-FR', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                })}
              </div>
            </div>
            <div className="fact">
              <div className="k">Heure de début</div>
              <div className="v">{event.start_time.slice(0, 5)}</div>
            </div>
            <div className="fact">
              <div className="k">Lieu</div>
              <div className="v">{event.location || 'À préciser'}</div>
            </div>
            <div className="fact">
              <div className="k">Catégorie</div>
              <div className="v">{event.category}</div>
            </div>
          </div>

          <div className="event-desc">{event.description || 'Description à venir.'}</div>
        </div>

        <aside className="event-panel">
          <h3>Participation</h3>
          <div style={{ marginTop: 12, fontSize: 14, color: 'var(--ink-soft)' }}>
            <strong style={{ color: 'var(--ink)' }}>{registered}</strong> / {event.max_capacity} places prises
          </div>
          <div className="capacity-bar">
            <div style={{ width: `${Math.min(100, (registered / event.max_capacity) * 100)}%` }} />
          </div>
          <p style={{ marginTop: 10, fontSize: 13.5, color: full ? 'var(--danger)' : 'var(--ok)', fontWeight: 600 }}>
            {full ? 'Événement complet' : `${left} place${left > 1 ? 's' : ''} disponible${left > 1 ? 's' : ''}`}
          </p>

          {message && <div className="form-success" style={{ marginTop: 12 }}>{message}</div>}
          {error && <div className="form-error" style={{ marginTop: 12 }}>{error}</div>}

          {event.my_registration ? (
            <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>
              {busy ? 'Annulation…' : 'Annuler mon inscription'}
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={onRegister}
              disabled={busy || full || event.status !== 'published'}
            >
              {full ? 'Complet' : user ? 'Je participe' : 'Se connecter pour participer'}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
