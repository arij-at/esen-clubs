import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { api } from '../../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const d = await api.post('/auth/forgot-password', { email });
      setMessage(d.message);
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
          <h2>Mot de passe oublié ?</h2>
          <p>Nous vous envoyons un lien sécurisé, valable une heure, pour définir un nouveau mot de passe.</p>
        </div>
      }
    >
      <h1>Mot de passe oublié</h1>
      <p className="auth-sub">Entrez votre adresse email universitaire ESEN.</p>

      <form className="auth-form" onSubmit={onSubmit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        {message && <div className="form-success" role="status">{message}</div>}

        <div className="form-field">
          <label className="form-label" htmlFor="email">Email ESEN</label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder="nom.prenom@esen.tn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Envoi…' : 'Recevoir le lien'}
        </button>
      </form>

      <div className="auth-alt">
        <p>
          <Link to="/login">Retour à la connexion</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
