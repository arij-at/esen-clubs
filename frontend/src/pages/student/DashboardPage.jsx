import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { DateChip, CategoryTag } from '../../components/EventItem';

function Row({ reg, showStatus }) {
  return (
    <div className="ledger-row">
      <DateChip date={reg.date} />
      <div className="ledger-main">
        <div className="ledger-club">{reg.club_name}</div>
        <div className="ledger-title">{reg.title}</div>
        <div className="ledger-meta">
          <span>🕑 {reg.start_time.slice(0, 5)}</span>
          {reg.location && <span>📍 {reg.location}</span>}
        </div>
      </div>
      <div className="ledger-side">
        <CategoryTag category={reg.category} />
        {showStatus && (
          <span
            className={
              'badge ' +
              (reg.event_status === 'cancelled' || reg.status === 'cancelled'
                ? 'badge-danger'
                : reg.date < new Date().toISOString().slice(0, 10)
                  ? 'badge-neutral'
                  : 'badge-ok')
            }
          >
            {reg.event_status === 'cancelled'
              ? 'Événement annulé'
              : reg.status === 'cancelled'
                ? 'Annulée'
                : reg.date < new Date().toISOString().slice(0, 10)
                  ? 'Passé'
                  : 'Confirmée'}
          </span>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('registrations');
  const [upcoming, setUpcoming] = useState([]);
  const [history, setHistory] = useState([]);
  const [follows, setFollows] = useState([]);

  useEffect(() => {
    api.get('/registrations/me').then((d) => {
      setUpcoming(d.upcoming);
      setHistory(d.history);
    });
    api.get('/follows/me').then((d) => setFollows(d.clubs));
  }, []);

  async function unfollow(clubId) {
    await api.delete(`/clubs/${clubId}/follow`);
    api.get('/follows/me').then((d) => setFollows(d.clubs));
  }

  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">Mon espace</span>
        <h1>Bonjour {user.firstName} 👋</h1>
        <p>Gérez vos inscriptions, vos clubs suivis et vos informations personnelles.</p>
      </div>

      <div className="stat-strip">
        <div className="stat"><div className="n">{upcoming.length}</div><div className="l">Inscription{upcoming.length > 1 ? 's' : ''} à venir</div></div>
        <div className="stat"><div className="n">{history.length}</div><div className="l">Historique</div></div>
        <div className="stat"><div className="n">{follows.length}</div><div className="l">Club{follows.length > 1 ? 's' : ''} suivi{follows.length > 1 ? 's' : ''}</div></div>
      </div>

      <div className="dash-tabs">
        <button className={'dash-tab' + (tab === 'registrations' ? ' active' : '')} onClick={() => setTab('registrations')}>
          Mes inscriptions
        </button>
        <button className={'dash-tab' + (tab === 'clubs' ? ' active' : '')} onClick={() => setTab('clubs')}>
          Clubs suivis
        </button>
        <button className={'dash-tab' + (tab === 'account' ? ' active' : '')} onClick={() => setTab('account')}>
          Mon compte
        </button>
      </div>

      {tab === 'registrations' && (
        <>
          <div className="section-title"><h2>À venir</h2></div>
          {upcoming.length === 0 ? (
            <div className="empty">
              Aucune inscription à venir. <Link to="/events">Parcourir les événements</Link>
            </div>
          ) : (
            <div className="ledger">
              {upcoming.map((r) => <Row key={r.id} reg={r} showStatus />)}
            </div>
          )}
          <div className="section-title"><h2>Historique</h2></div>
          {history.length === 0 ? (
            <div className="empty">Votre historique apparaîtra ici après vos premiers événements.</div>
          ) : (
            <div className="ledger" style={{ marginBottom: 'var(--s-6)' }}>
              {history.map((r) => <Row key={r.id} reg={r} showStatus />)}
            </div>
          )}
        </>
      )}

      {tab === 'clubs' && (
        follows.length === 0 ? (
          <div className="empty">
            Vous ne suivez aucun club pour l'instant. <Link to="/clubs">Découvrir les clubs</Link>
          </div>
        ) : (
          <div className="club-grid" style={{ marginBottom: 'var(--s-6)' }}>
            {follows.map((c) => (
              <div className="club-tile" key={c.id}>
                <div className="club-tile-head">
                  <div className="club-logo">
                    {c.logo ? <img src={`/uploads/${c.logo}`} alt={c.name} /> : c.name.charAt(0)}
                  </div>
                  <div>
                    <h3>{c.name}</h3>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-faint)' }}>
                      {c.upcoming_events} événement{c.upcoming_events > 1 ? 's' : ''} à venir
                    </span>
                  </div>
                </div>
                <div className="club-tile-foot">
                  <Link to={`/clubs/${c.id}`} style={{ fontSize: 13, fontWeight: 600 }}>Voir le club →</Link>
                  <button className="follow-btn following" onClick={() => unfollow(c.id)}>✓ Suivi</button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'account' && (
        <div style={{ maxWidth: 480, marginBottom: 'var(--s-6)' }}>
          <div className="fact" style={{ marginBottom: 12 }}>
            <div className="k">Nom complet</div>
            <div className="v">{user.firstName} {user.lastName}</div>
          </div>
          <div className="fact" style={{ marginBottom: 12 }}>
            <div className="k">Email universitaire</div>
            <div className="v">{user.email}</div>
          </div>
          <div className="fact" style={{ marginBottom: 12 }}>
            <div className="k">Rôle</div>
            <div className="v">{user.role === 'leader' ? 'Responsable de club' : 'Étudiant·e'}</div>
          </div>
          <div className="fact">
            <div className="k">Membre depuis</div>
            <div className="v">{new Date(user.createdAt).toLocaleDateString('fr-FR')}</div>
          </div>
        </div>
      )}
    </div>
  );
}
