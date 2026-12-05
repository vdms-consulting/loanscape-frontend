# LOANSCAPE Angular Frontend

Frontend Angular standalone pour le MVP LOANSCAPE CoreSystem TPC.

## Prérequis
- Node.js compatible avec Angular CLI 19
- npm
- Backend Spring Boot démarré sur `http://localhost:8080`

## Installation et lancement

```bash
npm install
npm start
```

Ouvrir `http://localhost:4200`.

## Build

```bash
npm run build
```

## Configuration API et CORS

Le client appelle `/api/...` sur la même origine. En développement, configurer un proxy Angular vers le backend (voir `proxy.conf.json`) et lancer `ng serve --proxy-config proxy.conf.json`.

Le backend doit autoriser l'origine `http://localhost:4200` ou utiliser ce proxy.

## Périmètre livré
- Tableau de bord avec compteurs réels issus de l'API
- Consultation et création des contreparties
- Consultation et création des deals
- Consultation des tranches par deal et création de tranche
- Consultation des participations et événements d'une tranche
- Aucun jeu de données de démonstration ni préchargement local

## Limites fonctionnelles connues
Les formulaires de création de participations et d'événements ne sont pas encore inclus dans cette première version de l'interface. Les listes sont consultables si le backend possède les routes correspondantes.
