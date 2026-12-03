import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import EventForm from '../../components/EventForm';

export default function LeaderEventEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/leader/events/${id}`).then((d) => setEvent(d.event)).catch((e) => {
      if (e.status === 404) setNotFound(true);
    });
  }, [id]);

  async function onSubmit(form) {
    setBusy(true);
    setError('');
    try {
      await api.put(`/leader/events/${id}`, form);
      navigate('/leader/events');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (notFound) return <div className="empty">Événement introuvable.</div>;
  if (!event) return <div className="empty">Chargement…</div>;

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Modifier l'événement</h1>
        {event.status === 'published' && (
          <p style={{ color: 'var(--warn)' }}>
            Cet événement est publié : chaque modification notifiera automatiquement les étudiants inscrits.
          </p>
        )}
        {event.status === 'cancelled' && (
          <p style={{ color: 'var(--danger)' }}>Cet événement est annulé et ne peut plus être modifié.</p>
        )}
      </div>
      <div className="panel" style={{ maxWidth: 640 }}>
        <EventForm initial={event} onSubmit={onSubmit} busy={busy} error={error} submitLabel="Enregistrer les modifications" />
      </div>
    </>
  );
}
