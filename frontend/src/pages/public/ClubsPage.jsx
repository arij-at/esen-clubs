import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function ClubsPage() {
  const { user } = useAuth();
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  function load() {
    api.get('/clubs').then((d) => setClubs(d.clubs)).finally(() => setLoading(false));
  }
  useEffect(load, [user]);

  async function toggleFollow(club) {
    if (!user) return;
    if (club.is_following) {
      await api.delete(`/clubs/${club.id}/follow`);
    } else {
      await api.post(`/clubs/${club.id}/follow`);
    }
    load();
  }

  const filtered = clubs.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase())
      || (c.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">Vie étudiante</span>
        <h1>Les clubs de l'ESEN</h1>
        <p>
          {clubs.length} clubs officiels de l'École Supérieure de l'Économie Numérique.
          {user ? ' Suivez vos clubs préférés pour être averti de leurs nouveaux événements.' : ' Connectez-vous pour suivre un club.'}
        </p>
      </div>

      <div className="toolbar">
        <input
          className="form-input search"
          placeholder="Rechercher un club…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="empty">Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="empty">Aucun club ne correspond à cette recherche.</div>
      ) : (
        <div className="club-grid" style={{ marginBottom: 'var(--s-6)' }}>
          {filtered.map((c) => (
            <div className="club-tile" key={c.id}>
              <Link to={`/clubs/${c.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                <div className="club-tile-head">
                  <div className="club-logo">
                    {c.logo ? <img src={`/uploads/${c.logo}`} alt={c.name} /> : c.name.charAt(0)}
                  </div>
                  <h3>{c.name}</h3>
                </div>
              </Link>
              <p>{c.description || 'Présentation du club à venir.'}</p>
              <div className="club-tile-foot">
                <span style={{ fontSize: 13, color: 'var(--ink-faint)' }}>
                  {c.follower_count} follower{c.follower_count > 1 ? 's' : ''}
                </span>
                {user ? (
                  <button
                    className={'follow-btn' + (c.is_following ? ' following' : '')}
                    onClick={() => toggleFollow(c)}
                  >
                    {c.is_following ? '✓ Suivi' : '+ Suivre'}
                  </button>
                ) : (
                  <Link to="/login" className="follow-btn">Suivre</Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
