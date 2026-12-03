import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import EventForm from '../../components/EventForm';

export default function LeaderEventCreatePage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(form) {
    setBusy(true);
    setError('');
    try {
      const d = await api.post('/leader/events', form);
      navigate(`/leader/events?created=${d.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Créer un événement</h1>
        <p>
          L'événement est créé en brouillon : il n'apparaît pas aux étudiants tant que vous ne le
          publiez pas depuis « Gérer les événements ».
        </p>
      </div>
      <div className="panel" style={{ maxWidth: 640 }}>
        <EventForm onSubmit={onSubmit} busy={busy} error={error} submitLabel="Créer l'événement (brouillon)" />
      </div>
    </>
  );
}
