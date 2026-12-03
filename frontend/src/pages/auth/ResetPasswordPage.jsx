import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { api } from '../../api/client';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout side={null}>
        <h1>Lien invalide</h1>
        <p className="auth-sub">Ce lien de réinitialisation est incomplet.</p>
        <div className="auth-alt">
          <p><Link to="/forgot-password">Demander un nouveau lien</Link></p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout side={null}>
      <h1>Nouveau mot de passe</h1>
      <p className="auth-sub">Choisissez un mot de passe d'au moins 8 caractères.</p>

      <form className="auth-form" onSubmit={onSubmit}>
        {error && <div className="form-error" role="alert">{error}</div>}

        <div className="form-field">
          <label className="form-label" htmlFor="password">Mot de passe</label>
          <input id="password" type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="confirm">Confirmation</label>
          <input id="confirm" type="password" className="form-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
        </div>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Mise à jour…' : 'Mettre à jour'}
        </button>
      </form>

      <div className="auth-alt">
        <p><Link to="/login">Retour à la connexion</Link></p>
      </div>
    </AuthLayout>
  );
}
