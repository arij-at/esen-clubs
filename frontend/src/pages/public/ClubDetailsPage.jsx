import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import EventItem from '../../components/EventItem';

export default function ClubDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [notFound, setNotFound] = useState(false);

  function load() {
    api
      .get(`/clubs/${id}`)
      .then((d) => {
        setClub(d.club);
        setEvents(d.events);
      })
      .catch((err) => setNotFound(err.status === 404));
  }

  useEffect(load, [id, user]);

  async function toggleFollow() {
    if (!user) return;
    if (club.is_following) {
      await api.delete(`/clubs/${club.id}/follow`);
    } else {
      await api.post(`/clubs/${club.id}/follow`);
    }
    load();
  }

  if (notFound) {
    return (
      <div className="container">
        <div className="empty">Club introuvable. <Link to="/clubs">Retour aux clubs</Link></div>
      </div>
    );
  }

  if (!club) {
    return <div className="container"><div className="empty">Chargement…</div></div>;
  }

  return (
    <div className="container">
      <div className="club-hero" style={{ marginTop: 'var(--s-5)' }}>
        <div className="club-logo">
          {club.logo ? <img src={`/uploads/${club.logo}`} alt={club.name} /> : club.name.charAt(0)}
        </div>
        <div>
          <span className="eyebrow">Club ESEN</span>
          <h1 style={{ fontSize: 26 }}>{club.name}</h1>
          <div className="club-hero-meta">
            <span><strong>{club.follower_count}</strong> follower{club.follower_count > 1 ? 's' : ''}</span>
            <span><strong>{events.length}</strong> événement{events.length > 1 ? 's' : ''} à venir</span>
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          {user ? (
            <button className={'follow-btn' + (club.is_following ? ' following' : '')} onClick={toggleFollow}>
              {club.is_following ? '✓ Suivi' : '+ Suivre ce club'}
            </button>
          ) : (
            <Link to="/login" className="btn btn-ghost">Se connecter pour suivre</Link>
          )}
        </div>
      </div>

      <div className="section-title"><h2>À propos</h2></div>
      <p style={{ color: 'var(--ink-soft)', maxWidth: '70ch', lineHeight: 1.7 }}>
        {club.description || "La présentation de ce club n'a pas encore été renseignée par son équipe."}
      </p>

      <div className="section-title">
        <h2>Événements à venir</h2>
        <Link to={`/events?club=${club.id}`} style={{ fontSize: 14, fontWeight: 600 }}>Tout voir →</Link>
      </div>
      {events.length === 0 ? (
        <div className="empty">
          Aucun événement programmé pour le moment. Suivez ce club pour être averti dès qu'un événement est publié.
        </div>
      ) : (
        <div className="ledger" style={{ marginBottom: 'var(--s-6)' }}>
          {events.map((e) => <EventItem key={e.id} event={{ ...e, club_name: null }} showClub={false} />)}
        </div>
      )}
    </div>
  );
}
