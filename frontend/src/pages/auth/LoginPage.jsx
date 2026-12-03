import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'leader' ? '/leader' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      side={
        <div className="auth-side-body">
          <h2>Les clubs et événements de l'ESEN, enfin au même endroit.</h2>
          <p>
            Découvrez les activités des clubs, inscrivez-vous en un clic et suivez vos clubs préférés —
            plus besoin de chercher sur plusieurs pages Facebook.
          </p>
        </div>
      }
    >
      <h1>Connexion</h1>
      <p className="auth-sub">Utilisez votre adresse email universitaire ESEN.</p>

      <form className="auth-form" onSubmit={onSubmit}>
        {error && <div className="form-error" role="alert">{error}</div>}

        <div className="form-field">
          <label className="form-label" htmlFor="email">Email ESEN</label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder="nom.prenom@esen.tn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      <div className="auth-alt">
        <p>
          Pas encore de compte ? <Link to="/register">Créer un compte</Link>
          <br />
          <Link to="/forgot-password">Mot de passe oublié ?</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
