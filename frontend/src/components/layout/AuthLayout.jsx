import { Link } from 'react-router-dom';
import { LogoMark, LogoFull } from '../Logo';
import '../../styles/auth.css';

export default function AuthLayout({ side, children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <Link to="/" className="auth-brand">
          <LogoFull />
        </Link>
        {side}
        <p className="auth-side-foot">© {new Date().getFullYear()} ESEN — Université de La Manouba</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <span className="auth-card-mark">
            <LogoMark size={30} />
          </span>
          {children}
        </div>
      </main>
    </div>
  );
}
