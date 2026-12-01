# ElecTracker — Backoffice

Interface d'administration (React + Vite) : tableau de bord, validation des paiements Mobile Money, gestion des comptes et des plans, coûts IA.
Elle consomme l'API `/admin/*` de [elec_tracker_be](https://github.com/thierry1804/elec_tracker_be) ; seuls les comptes listés dans `ADMIN_EMAILS` y accèdent (connexion Google).

## Développement

```bash
npm install
npm run dev      # /__api est proxifié vers http://127.0.0.1:8000 (VITE_DEV_API_TARGET)
npm test
```

## Production

Créer `.env.production` (voir `.env.example`) avec `VITE_API_URL` et `VITE_GOOGLE_CLIENT_ID`, puis :

```bash
npm run build
docker compose up -d --build   # sert dist/ via nginx (Dockerfile.static), réseau elec-api_default
```

L'origine du backoffice doit figurer dans `CORS_ALLOW_ORIGIN` de l'API et dans les origines JavaScript autorisées du client OAuth Google.
