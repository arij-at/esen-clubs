import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';

export default function LeaderParticipantsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/leader/events/${id}/participants`).then(setData).catch((e) => {
      if (e.status === 404) setNotFound(true);
    });
  }, [id]);

  if (notFound) {
    return <div className="empty">Événement introuvable. <Link to="/leader/events">Retour</Link></div>;
  }
  if (!data) return <div className="empty">Chargement…</div>;

  const { event, participants } = data;

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Participants — {event.title}</h1>
        <p>
          {new Date(event.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          {' · '}{participants.length} inscription{participants.length > 1 ? 's' : ''} confirmée{participants.length > 1 ? 's' : ''} sur {event.max_capacity} places
          {' · '}
          <span className={`status-pill status-${event.status}`}>
            {event.status === 'published' ? 'Publié' : event.status === 'draft' ? 'Brouillon' : 'Annulé'}
          </span>
        </p>
      </div>

      {participants.length === 0 ? (
        <div className="empty">Aucun étudiant inscrit pour le moment.</div>
      ) : (
        <div className="panel">
          <table className="mgmt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Email universitaire</th>
                <th>Date d'inscription</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p, i) => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--ink-faint)' }}>{i + 1}</td>
                  <td><strong>{p.first_name} {p.last_name}</strong></td>
                  <td>{p.email}</td>
                  <td style={{ color: 'var(--ink-soft)' }}>
                    {new Date(p.registration_date).toLocaleString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
