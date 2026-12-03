import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { useEffect, useState } from 'react';
import { LogoMark } from '../Logo';
import '../../styles/leader.css';

export default function LeaderLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);

  useEffect(() => {
    api.get('/leader/overview').then((d) => setClub(d.club)).catch(() => {});
  }, []);

  async function onLogout() {
    await logout();
    navigate('/login');
  }

  const navClass = ({ isActive }) => 'leader-link' + (isActive ? ' active' : '');

  return (
    <div className="leader-shell">
      <aside className="leader-side">
        <Link to="/leader" className="leader-brand">
          <LogoMark size={30} />
          <strong>ESEN Clubs</strong>
        </Link>
        <div className="leader-club-chip">
          <span className="club-lbl">Espace responsable</span>
          {club ? club.name : 'Chargement…'}
        </div>
        <nav className="leader-nav">
          <NavLink to="/leader" end className={navClass}>Tableau de bord</NavLink>
          <NavLink to="/leader/club" className={navClass}>Mon club</NavLink>
          <NavLink to="/leader/events" className={navClass}>Gérer les événements</NavLink>
          <NavLink to="/leader/events/new" className={navClass}>Créer un événement</NavLink>
          <div className="leader-nav-sep" />
          <span className="leader-nav-title">Site public</span>
          <NavLink to="/" end className={navClass}>Accueil</NavLink>
          <NavLink to="/events" className={navClass}>Événements</NavLink>
          <NavLink to="/clubs" className={navClass}>Clubs</NavLink>
        </nav>
        <div className="leader-side-foot">
          <span>{user.firstName} {user.lastName}</span>
          <Link to="/">← Retour au site</Link>
          <button onClick={onLogout}>Déconnexion</button>
        </div>
      </aside>
      <main className="leader-main">
        <Outlet context={{ club, setClub }} />
      </main>
    </div>
  );
}
