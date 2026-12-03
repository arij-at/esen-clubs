import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';

export default function LeaderClubPage() {
  const { club, setClub } = useOutletContext();
  const [description, setDescription] = useState(club.description || '');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  if (!club) {
    return <div className="empty">Chargement…</div>;
  }

  useEffect(() => {
    setDescription(club.description || '');
  }, [club.id]);

  async function saveDescription(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const d = await api.put('/leader/club', { description });
      setClub(d.club);
      setStatus('Description enregistrée.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadLogo(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('logo', file);
      const d = await api.post('/leader/club/logo', fd);
      setClub(d.club);
      setStatus('Logo mis à jour.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Espace responsable</span>
        <h1>Mon club — {club.name}</h1>
        <p>Ces informations sont visibles par tous les étudiants sur la page publique du club.</p>
      </div>

      <div className="panel">
        <h3>Logo du club</h3>
        <div className="logo-picker">
          <div className="logo-preview">
            {club.logo ? <img src={`/uploads/${club.logo}`} alt={club.name} /> : club.name.charAt(0)}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={uploadLogo}
              disabled={busy}
              style={{ fontSize: 14 }}
            />
            <p style={{ fontSize: 12.5, color: 'var(--ink-faint)', marginTop: 6 }}>
              JPG, PNG ou WebP — 3 Mo maximum.
            </p>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Présentation du club</h3>
        <form onSubmit={saveDescription}>
          <div className="form-field">
            <label className="form-label" htmlFor="description">Description et activités</label>
            <textarea
              id="description"
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez la mission du club, ses activités, ses moments forts…"
            />
          </div>
          {status && <div className="form-success" role="status">{status}</div>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      </div>
    </>
  );
}
