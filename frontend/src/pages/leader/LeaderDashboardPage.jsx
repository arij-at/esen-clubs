import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';
import { DateChip } from '../../components/EventItem';

export default function LeaderDashboardPage() {
  const { club } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/leader/overview').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return <div className="empty">{error}</div>;
  }
  if (!data || !club) {
    return <div className="empty">Chargement…</div>;
  }

  const { stats, activity, upcoming } = data;

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Tableau de bord — {club.name}</h1>
      </div>

      <div className="stat-strip">
        <div className="stat"><div className="n">{stats.published_events}</div><div className="l">Événements créés</div></div>
        <div className="stat"><div className="n">{stats.upcoming_events}</div><div className="l">Événements à venir</div></div>
        <div className="stat"><div className="n">{stats.total_registrations}</div><div className="l">Inscriptions totales</div></div>
        <div className="stat"><div className="n">{stats.followers}</div><div className="l">Abonnés au club</div></div>
      </div>

      <div className="panel">
        <h3>Prochains événements publiés</h3>
        {upcoming.length === 0 ? (
          <p style={{ color: 'var(--ink-faint)', fontSize: 14 }}>
            Aucun événement publié à venir. <Link to="/leader/events/new">Créer un événement</Link>
          </p>
        ) : (
          <div className="ledger">
            {upcoming.map((e) => (
              <div className="ledger-row" key={e.id}>
                <DateChip date={e.date} />
                <div className="ledger-main">
                  <div className="ledger-title">{e.title}</div>
                  <div className="ledger-meta">
                    <span>🕑 {e.start_time.slice(0, 5)}</span>
                    {e.location && <span>📍 {e.location}</span>}
                  </div>
                </div>
                <div className="ledger-side">
                  <span className="badge badge-ok">{e.registration_count}/{e.max_capacity} inscrits</span>
                  <Link to={`/leader/events/${e.id}/participants`} style={{ fontSize: 13, fontWeight: 600 }}>
                    Participants →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel">
        <h3>Activité récente</h3>
        {activity.length === 0 ? (
          <p style={{ color: 'var(--ink-faint)', fontSize: 14 }}>Aucune inscription pour le moment.</p>
        ) : (
          activity.map((a, i) => (
            <div className="activity-item" key={i}>
              <span>
                <strong>{a.first_name} {a.last_name}</strong> s'est inscrit{a.first_name.endsWith('e') ? 'e' : ''} à « {a.title} »
              </span>
              <time style={{ color: 'var(--ink-faint)', whiteSpace: 'nowrap' }}>
                {new Date(a.registration_date).toLocaleDateString('fr-FR')}
              </time>
            </div>
          ))
        )}
      </div>
    </>
  );
}
