# ESEN Clubs — Plateforme des clubs & événements de l'ESEN

Plateforme web centralisant les clubs et événements de l'**École Supérieure de l'Économie Numérique** (Université de La Manouba) : découverte des événements, inscriptions en un clic, suivi des clubs, notifications et rappels automatiques.

## Fonctionnalités

**Étudiants**
- Compte réservé aux adresses ESEN (`nom.prenom@esen.tn`), connexion sécurisée (sessions serveur, mots de passe hachés bcrypt)
- Découverte des événements : recherche, filtres (club, catégorie, dates), disponibilité en temps réel
- Inscription / annulation avec contrôle de capacité **transactionnel** (aucun dépassement possible, même en cas d'inscriptions simultanées)
- Suivi de clubs, tableau de bord personnel (inscriptions, historique, clubs suivis)
- Notifications in-app + emails : confirmation, modification, annulation, nouveaux événements des clubs suivis, rappel 24 h avant l'événement

**Responsables de club**
- Tableau de bord dédié (statistiques, activité récente, événements à venir)
- Gestion du club : description, logo, informations visibles publiquement
- Création d'événements (brouillon → publication), modification, annulation, suppression
- Liste des participants (noms + emails universitaires), réservée au responsable du club

**Rôles** : un étudiant ne peut jamais accéder aux pages / API des responsables (double contrôle : garde côté front + middleware côté API + requêtes filtrées par club).

## Stack technique

| Couche | Choix |
|---|---|
| Frontend | React 18 + Vite + React Router, CSS artisanal (design system ESEN) |
| Backend | Node.js + Express (API REST), sessions `express-session` stockées dans MySQL |
| Base de données | MySQL 8+ (InnoDB, utf8mb4) |
| Emails | Nodemailer (SMTP configurable) |
| Rappels | node-cron (job horaire) |

## Installation

### Prérequis
- Node.js 18+
- MySQL 8+ (local ou distant)

### 1. Base de données
```sql
CREATE DATABASE esen_clubs CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
```bash
mysql -u root -p esen_clubs < database/schema/001_schema.sql
mysql -u root -p esen_clubs < database/schema/002_seed_clubs.sql   # les 8 vrais clubs ESEN
```

### 2. Configuration
```bash
cp configuration/.env.example configuration/.env
# éditer : DATABASE_URL, SESSION_SECRET, CLIENT_URL, SMTP_*
```

### 3. Backend
```bash
cd backend
npm install
npm run dev        # API sur http://localhost:4000
```
Sans SMTP configuré, les emails sont affichés dans la console du serveur.

### 4. Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (proxy /api → :4000)
```

### 5. Attribuer un responsable de club
```bash
cd backend
node src/scripts/assign-leader.js prenom.nom@esen.tn motdepasse "Enactus ESEN Manouba"
```
Crée (ou promeut) le compte puis le lie au club. C'est le seul moyen d'obtenir le rôle `leader` — impossible via l'inscription publique.

## Production
- `NODE_ENV=production` (cookies `secure` activés — servir en HTTPS)
- Configurer un `SESSION_SECRET` long et aléatoire
- Renseigner les variables SMTP réelles
- Servir `frontend/dist` via un serveur statique et proxifier `/api` + `/uploads` vers l'API

## Structure du projet
```
frontend/   pages (auth, public, student, leader), composants, styles (design system ESEN)
backend/    routes, controllers, models, middleware, services (mailer, notifications), jobs (rappels)
database/   schema MySQL + seed des 8 clubs
configuration/  .env (non versionné) et .env.example
```

## Notes
- Aucune donnée fictive : le seed ne contient que les 8 clubs réels (Enactus ESEN Manouba, Apollo ESEN, GreenESEN, Joker ESEN, EsenChessClub, ESEN HIVE CLUB, Esen Ambassadors, ESEN Microsoft Community). Les événements et comptes sont créés par l'usage réel de la plateforme.
