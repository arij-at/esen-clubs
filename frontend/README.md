# ESEN Clubs — Frontend

Interface React de la plateforme ESEN Clubs (React 18 + Vite + React Router, CSS artisanal sans framework UI).

## Prérequis

- Node.js 18+
- Le backend (`../backend`) doit tourner sur le port 4000

## Installation

```bash
npm install
```

## Lancement

```bash
npm run dev
```

Le site est disponible sur `http://localhost:5173`. Le proxy Vite redirige `/api` et `/uploads` vers le backend (`http://localhost:4000`, voir `vite.config.js`).

## Build de production

```bash
npm run build
npm run preview
```

## Structure

```
src/
  components/       Composants réutilisables (Logo, EventForm, layouts…)
  pages/
    auth/           Connexion, inscription, mot de passe oublié
    public/         Accueil, événements, clubs, détails
    student/        Tableau de bord étudiant, notifications
    leader/         Tableau de bord responsable, mon club, événements, participants
  styles/           Design system ESEN (tokens.css, site.css, forms.css…)
  assets/           Logo officiel ESEN
```

## Comptes de test

Les comptes responsables de club sont créés via le script `backend/src/scripts/create-leaders.js` (voir le README racine).
