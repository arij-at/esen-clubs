import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';

const STATUS_LABELS = { published: 'Publié', draft: 'Brouillon', cancelled: 'Annulé' };

export default function LeaderEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [params] = useSearchParams();

  function load() {
    api.get('/leader/events').then((d) => setEvents(d.events)).finally(() => setLoading(false));
  }
  useEffect(() => {
    load();
    if (params.get('created')) setMessage('Événement créé en brouillon — il n\'apparaîtra pas sur le site public tant qu\'il n\'est pas publié. Cliquez sur « Publier » ci-dessous.');
  }, []);

  async function act(id, action, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setError('');
    setMessage('');
    try {
      if (action === 'publish') {
        await api.post(`/leader/events/${id}/publish`);
        setMessage('Événement publié. Les abonnés du club ont été notifiés.');
      } else if (action === 'cancel') {
        await api.post(`/leader/events/${id}/cancel`);
        setMessage('Événement annulé. Les étudiants inscrits ont été notifiés.');
      } else if (action === 'delete') {
        await api.delete(`/leader/events/${id}`);
        setMessage('Événement supprimé.');
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Gérer les événements</h1>
        {message && <div className="form-success" style={{ marginTop: 12 }}>{message}</div>}
        {error && <div className="form-error" style={{ marginTop: 12 }}>{error}</div>}
      </div>

      {loading ? (
        <div className="empty">Chargement…</div>
      ) : events.length === 0 ? (
        <div className="empty">
          Aucun événement pour le moment. <Link to="/leader/events/new">Créer votre premier événement</Link>
        </div>
      ) : (
        <div className="panel">
          <table className="mgmt-table">
            <thead>
              <tr>
                <th>Événement</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Inscriptions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const upcoming = e.date >= new Date().toISOString().slice(0, 10);
                return (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.title}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-faint)' }}>
                        {e.category} · {e.location || 'lieu à préciser'}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(e.date + 'T12:00:00').toLocaleDateString('fr-FR')}
                      <div style={{ fontSize: 12.5, color: 'var(--ink-faint)' }}>{e.start_time.slice(0, 5)}</div>
                    </td>
                    <td>
                      <span className={`status-pill status-${e.status}`}>{STATUS_LABELS[e.status]}</span>
                    </td>
                    <td>
                      <span className="participants-count">{e.registration_count}</span>
                      <span style={{ color: 'var(--ink-faint)' }}> / {e.max_capacity}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {e.status === 'draft' && (
                          <button className="mini-btn" onClick={() => act(e.id, 'publish')}>Publier</button>
                        )}
                        {e.status !== 'cancelled' && (
                          <Link to={`/leader/events/${e.id}/edit`} className="mini-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                            Modifier
                          </Link>
                        )}
                        {e.status === 'published' && upcoming && (
                          <button
                            className="mini-btn danger"
                            onClick={() => act(e.id, 'cancel', `Annuler « ${e.title} » ? Les ${e.registration_count} inscrit(s) seront notifié(s).`)}
                          >
                            Annuler
                          </button>
                        )}
                        <Link to={`/leader/events/${e.id}/participants`} className="mini-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                          Participants
                        </Link>
                        <button
                          className="mini-btn danger"
                          disabled={e.registration_count > 0}
                          title={e.registration_count > 0 ? 'Impossible : des étudiants sont inscrits. Annulez plutôt.' : 'Supprimer'}
                          onClick={() => act(e.id, 'delete', `Supprimer définitivement « ${e.title} » ?`)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
