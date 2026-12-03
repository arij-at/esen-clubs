import { useState } from 'react';

const CATEGORIES = [
  ['culture', 'Culture'], ['sport', 'Sport'], ['technology', 'Technologie'],
  ['music', 'Musique'], ['community', 'Communauté'], ['gaming', 'Jeux'],
  ['environment', 'Environnement'], ['other', 'Autre']
];

export default function EventForm({ initial, busy, error, onSubmit, submitLabel }) {
  const [image, setImage] = useState(null);
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    date: initial?.date || '',
    start_time: (initial?.start_time || '').slice(0, 5),
    location: initial?.location || '',
    category: initial?.category || 'technology',
    max_capacity: initial?.max_capacity || 50
  });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      if (image) fd.append('image', image);
      onSubmit(fd);
    }}>
      {error && <div className="form-error" role="alert">{error}</div>}

      <div className="form-field">
        <label className="form-label" htmlFor="title">Titre *</label>
        <input id="title" className="form-input" value={form.title} onChange={set('title')} required />
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="description">Description</label>
        <textarea
          id="description"
          className="form-textarea"
          value={form.description}
          onChange={set('description')}
          placeholder="Programme, intervenants, consignes…"
        />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label className="form-label" htmlFor="date">Date *</label>
          <input id="date" type="date" className="form-input" value={form.date} onChange={set('date')} required />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="start_time">Heure de début *</label>
          <input id="start_time" type="time" className="form-input" value={form.start_time} onChange={set('start_time')} required />
        </div>
      </div>

      <div className="form-row">
        <div className="form-field">
          <label className="form-label" htmlFor="location">Lieu</label>
          <input id="location" className="form-input" value={form.location} onChange={set('location')} placeholder="Amphi, salle, campus…" />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="category">Catégorie *</label>
          <select id="category" className="select" style={{ height: 42 }} value={form.category} onChange={set('category')}>
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="form-field" style={{ maxWidth: 220 }}>
        <label className="form-label" htmlFor="max_capacity">Nombre de places maximum *</label>
        <input
          id="max_capacity"
          type="number"
          min="1"
          max="10000"
          className="form-input"
          value={form.max_capacity}
          onChange={set('max_capacity')}
          required
        />
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="image">Affiche de l'événement (optionnel)</label>
        <input
          id="image"
          type="file"
          className="form-input"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setImage(e.target.files[0] || null)}
        />
        {initial?.image && !image && (
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-faint)' }}>
            Une affiche est déjà définie — choisissez un fichier pour la remplacer.
          </p>
        )}
      </div>

      <button className="btn btn-primary" disabled={busy}>{submitLabel}</button>
    </form>
  );
}
