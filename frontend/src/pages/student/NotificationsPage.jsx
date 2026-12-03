import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

const TYPE_LABELS = {
  confirmation: 'Inscription confirmée',
  reminder: 'Rappel',
  event_updated: 'Événement modifié',
  event_cancelled: 'Événement annulé',
  new_event: 'Nouvel événement'
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  function load() {
    api
      .get('/notifications')
      .then((d) => {
        setNotifications(d.notifications);
        setUnread(d.unread);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function markAll() {
    await api.post('/notifications/read-all');
    load();
  }

  async function markOne(n) {
    if (n.is_read) return;
    await api.post(`/notifications/${n.id}/read`);
    load();
  }

  return (
    <div className="container">
      <div className="page-head" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <span className="eyebrow">Mon espace</span>
          <h1>Notifications</h1>
          <p>{unread > 0 ? `${unread} notification${unread > 1 ? 's' : ''} non lue${unread > 1 ? 's' : ''}.` : 'Vous êtes à jour.'}</p>
        </div>
        {unread > 0 && (
          <button className="btn btn-ghost" onClick={markAll} style={{ height: 36 }}>
            Tout marquer comme lu
          </button>
        )}
      </div>

      {loading ? (
        <div className="empty">Chargement…</div>
      ) : notifications.length === 0 ? (
        <div className="empty">
          Aucune notification pour le moment. Inscrivez-vous à des événements ou suivez des clubs
          pour recevoir des actualités. <Link to="/events">Voir les événements</Link>
        </div>
      ) : (
        <div className="notif-list" style={{ marginBottom: 'var(--s-6)' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={'notif' + (n.is_read ? '' : ' unread')}
              onClick={() => markOne(n)}
              style={{ cursor: n.is_read ? 'default' : 'pointer' }}
            >
              <span className="notif-dot" />
              <div style={{ minWidth: 0 }}>
                <div className="notif-title">{TYPE_LABELS[n.type] || n.type}</div>
                <p>{n.message}</p>
                <time>{new Date(n.created_at).toLocaleString('fr-FR')}</time>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
