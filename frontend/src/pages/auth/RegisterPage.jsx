import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../context/AuthContext';

const ESEN_EMAIL = /^[a-z0-9]+\.[a-z0-9]+@esen\.tn$/i;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');

    if (!ESEN_EMAIL.test(form.email.trim())) {
      setError('Veuillez utiliser votre adresse ESEN au format nom.prenom@esen.tn.');
      return;
    }
    if (form.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setBusy(true);
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password
      });
      navigate('/dashboard', { replace: true });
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
          <h2>Rejoignez la communauté ESEN.</h2>
          <p>
            Un seul compte pour vous inscrire aux événements des clubs, suivre leurs actualités et
            recevoir vos confirmations et rappels.
          </p>
        </div>
      }
    >
      <h1>Créer un compte</h1>
      <p className="auth-sub">Réservé aux étudiants de l'ESEN, avec votre adresse universitaire.</p>

      <form className="auth-form" onSubmit={onSubmit}>
        {error && <div className="form-error" role="alert">{error}</div>}

        <div className="form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="firstName">Prénom</label>
            <input id="firstName" className="form-input" value={form.firstName} onChange={set('firstName')} required />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="lastName">Nom</label>
            <input id="lastName" className="form-input" value={form.lastName} onChange={set('lastName')} required />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="email">Email ESEN</label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder="nom.prenom@esen.tn"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="password">Mot de passe</label>
            <input id="password" type="password" className="form-input" value={form.password} onChange={set('password')} autoComplete="new-password" required />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="confirm">Confirmation</label>
            <input id="confirm" type="password" className="form-input" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required />
          </div>
        </div>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Création…' : 'Créer mon compte'}
        </button>
      </form>

      <div className="auth-alt">
        <p>
          Déjà inscrit ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
