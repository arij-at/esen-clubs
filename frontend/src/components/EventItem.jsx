import { Link } from 'react-router-dom';

const MONTHS = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'];

export function DateChip({ date }) {
  const d = new Date(date + (date.length === 10 ? 'T12:00:00' : ''));
  return (
    <div className="date-chip">
      <div className="d-day">{d.getDate()}</div>
      <div className="d-month">{MONTHS[d.getMonth()]}</div>
    </div>
  );
}

export function availability(event) {
  const left = event.max_capacity - Number(event.registration_count);
  if (left <= 0) return { label: 'Complet', cls: 'badge-danger' };
  if (left <= Math.max(3, Math.ceil(event.max_capacity * 0.15))) return { label: `Plus que ${left} place${left > 1 ? 's' : ''}`, cls: 'badge-warn' };
  return { label: `${left} place${left > 1 ? 's' : ''} disponibles`, cls: 'badge-ok' };
}

export function CategoryTag({ category }) {
  const labels = {
    culture: 'Culture', sport: 'Sport', technology: 'Technologie', music: 'Musique',
    community: 'Communauté', gaming: 'Jeux', environment: 'Environnement', other: 'Autre'
  };
  return <span className="tag">{labels[category] || category}</span>;
}

export default function EventItem({ event, showClub = true }) {
  const av = availability(event);
  return (
    <Link to={`/events/${event.id}`} className="ledger-row" style={{ color: 'inherit', textDecoration: 'none' }}>
      <DateChip date={event.date} />
      <div className="ledger-main">
        {showClub && event.club_name && <div className="ledger-club">{event.club_name}</div>}
        <div className="ledger-title">{event.title}</div>
        <div className="ledger-meta">
          <span>🕑 {event.start_time.slice(0, 5)}</span>
          {event.location && <span>📍 {event.location}</span>}
        </div>
      </div>
      <div className="ledger-side">
        <CategoryTag category={event.category} />
        <span className={`badge ${av.cls}`}>{av.label}</span>
      </div>
    </Link>
  );
}
