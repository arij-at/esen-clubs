import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogoFull, LogoMark } from '../Logo';
import { api } from '../../api/client';
import '../../styles/site.css';

function initials(user) {
  return (user.firstName[0] + user.lastName[0]).toUpperCase();
}

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    api
      .get('/notifications/unread-count')
      .then((d) => setUnread(d.unread))
      .catch(() => {});
  }, [user, location.pathname]);

  const navClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <>
      <header className="site-header">
        <div className="container site-nav">
          <Link to="/" className="brand">
            <LogoFull compact />
          </Link>
          <nav className="nav-links">
            <NavLink to="/" end className={navClass}>Accueil</NavLink>
            <NavLink to="/events" className={navClass}>Événements</NavLink>
            <NavLink to="/clubs" className={navClass}>Clubs</NavLink>
          </nav>
          <div className="nav-right">
            {user ? (
              <>
                <Link to="/notifications" className={'bell' + (location.pathname === '/notifications' ? ' active' : '')} title="Notifications">
                  Notifications
                  {unread > 0 && <span className="bell-badge">{unread}</span>}
                </Link>
                <Link to="/dashboard" className="nav-user" title="Mon espace">
                  <span className="avatar">{initials(user)}</span>
                  <span>{user.firstName}</span>
                </Link>
                <button className="btn btn-ghost" style={{ height: 34, padding: '0 14px' }} onClick={logout}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Connexion</Link>
                <Link to="/register" className="btn btn-primary" style={{ height: 36, padding: '0 16px' }}>
                  Créer un compte
                </Link>
              </>
            )}
          </div>
          <button
            className="nav-burger"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-menu">
            <NavLink to="/" end className={navClass}>Accueil</NavLink>
            <NavLink to="/events" className={navClass}>Événements</NavLink>
            <NavLink to="/clubs" className={navClass}>Clubs</NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" className={navClass}>Mon espace</NavLink>
                <NavLink to="/notifications" className={navClass}>
                  Notifications{unread > 0 ? ` (${unread})` : ''}
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>Connexion</NavLink>
                <NavLink to="/register" className={navClass}>Créer un compte</NavLink>
              </>
            )}
          </nav>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <LogoMark size={22} /> ESEN Clubs — École Supérieure de l'Économie Numérique
          </span>
          <span>Université de La Manouba · {new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
