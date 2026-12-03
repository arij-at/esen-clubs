import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import EventItem from '../../components/EventItem';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', club: '', category: '', from: '', to: '' });

  useEffect(() => {
    api.get('/clubs').then((d) => setClubs(d.clubs)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.club) params.set('club', filters.club);
    if (filters.category) params.set('category', filters.category);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);

    setLoading(true);
    const t = setTimeout(() => {
      api
        .get(`/events${params.toString() ? `?${params}` : ''}`)
        .then((d) => setEvents(d.events))
        .finally(() => setLoading(false));
    }, filters.search ? 300 : 0);
    return () => clearTimeout(t);
  }, [filters]);

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });
  const hasFilters = filters.search || filters.club || filters.category || filters.from || filters.to;

  return (
    <div className="container">
      <div className="page-head">
        <span className="eyebrow">Agenda ESEN</span>
        <h1>Événements à venir</h1>
        <p>Toutes les activités publiées par les clubs de l'ESEN, triées par date.</p>
      </div>

      <div className="toolbar">
        <input
          className="form-input search"
          placeholder="Rechercher un événement…"
          value={filters.search}
          onChange={set('search')}
        />
        <select className="select" value={filters.club} onChange={set('club')}>
          <option value="">Tous les clubs</option>
          {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="select" value={filters.category} onChange={set('category')}>
          <option value="">Toutes catégories</option>
          <option value="culture">Culture</option>
          <option value="sport">Sport</option>
          <option value="technology">Technologie</option>
          <option value="music">Musique</option>
          <option value="community">Communauté</option>
          <option value="gaming">Jeux</option>
          <option value="environment">Environnement</option>
          <option value="other">Autre</option>
        </select>
        <input className="select" type="date" value={filters.from} onChange={set('from')} aria-label="À partir du" />
        <input className="select" type="date" value={filters.to} onChange={set('to')} aria-label="Jusqu'au" />
      </div>

      {loading ? (
        <div className="empty">Chargement…</div>
      ) : events.length === 0 ? (
        <div className="empty">
          {hasFilters
            ? 'Aucun événement ne correspond à ces critères.'
            : "Aucun événement à venir pour l'instant."}
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: 'var(--ink-faint)', marginBottom: 8 }}>
            {events.length} événement{events.length > 1 ? 's' : ''}
          </p>
          <div className="ledger">
            {events.map((e) => <EventItem key={e.id} event={e} />)}
          </div>
        </>
      )}
    </div>
  );
}
