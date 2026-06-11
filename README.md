# Piver Events

Mini-plateforme d'ingestion et de lecture d'événements utilisateur, sur un domaine **livraison de nourriture**.
Stack : FastAPI · PostgreSQL · React · Docker.

---

## Lancer le projet

### Prérequis

- Docker ≥ 24 et Docker Compose V2 (`docker compose version`)
- Aucune dépendance locale à installer

### Démarrage en une commande

```bash
cp .env.example .env          # requis — contient les credentials de la base
docker compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3000        |
| API      | http://localhost:8000        |
| Docs API | http://localhost:8000/docs   |

> Au premier lancement le build du frontend prend ~1 minute (compilation React).
> Attendez la ligne `start worker process` dans les logs avant d'ouvrir le navigateur.

### Arrêter / relancer

```bash
docker compose down        # arrête (données conservées)
docker compose down -v     # arrête + supprime le volume postgres
docker compose up          # relance sans rebuild
```

### Variables d'environnement

Voir `.env.example`. Les valeurs par défaut permettent de lancer le projet sans aucune modification.

| Variable | Rôle |
|---|---|
| `POSTGRES_DB` | Identifiant du catalogue PostgreSQL cible |
| `POSTGRES_USER` | Principal de connexion PostgreSQL |
| `POSTGRES_PASSWORD` | Credential d'authentification du principal |
| `DATABASE_URL` | DSN complet injecté dans SQLAlchemy (`postgresql://user:pass@host:port/piver_bd`) |
| `ALLOWED_ORIGINS` | Liste des origins autorisées par la politique CORS du backend |
| `VITE_API_URL` | Base URL de l'API résolue côté navigateur au moment du build |

Toutes les valeurs sont dans `.env.example` — copiez-le en `.env` avant de lancer.

---

## API — Référence

```
POST   /events                                          Créer un événement
GET    /events?user_id=&type=&created_after=&created_before=&limit=&offset=   Lister (filtré, paginé)
GET    /users/{user_id}/summary                         Résumé d'activité utilisateur
GET    /health                                          Healthcheck
```

### Types d'événements

| Type | Description |
|---|---|
| `order_placed` | Commande passée par le client |
| `payment_confirmed` | Paiement validé |
| `pickup` | Commande prise en charge par le livreur |
| `delivered` | Livraison effectuée |
| `cancelled` | Commande annulée |

### Exemples curl

```bash
# Créer un événement
curl -X POST http://localhost:8000/events \
  -H "Content-Type: application/json" \
  -d '{"user_id": "alice", "type": "order_placed", "payload": {"restaurant": "Pizza Roma", "total": 24.90}}'

# Lister les événements d'un utilisateur
curl "http://localhost:8000/events?user_id=alice"

# Filtrer par type et plage de dates
curl "http://localhost:8000/events?type=delivered&created_after=2024-01-01T00:00:00Z&created_before=2024-12-31T23:59:59Z"

# Résumé utilisateur
curl http://localhost:8000/users/alice/summary
```

La documentation interactive complète est disponible sur http://localhost:8000/docs.

---

## Tests

Les tests API tournent avec **pytest + SQLite** (pas besoin de Postgres) :

```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v
```

Ou depuis Docker :
```bash
docker compose run --rm backend pytest tests/ -v
```

13 tests couvrant : création, validation des types, filtres user\_id / type / dates, pagination, résumé utilisateur, isolation entre utilisateurs, cas 404.

---

## Structure du repo

```
.
├── backend/
│   ├── app/
│   │   ├── main.py        # point d'entrée FastAPI, CORS, création des tables
│   │   ├── models.py      # modèle SQLAlchemy Event + enum EventType
│   │   ├── schemas.py     # Pydantic : validation entrée/sortie
│   │   ├── crud.py        # requêtes base de données
│   │   ├── database.py    # engine SQLAlchemy, session, Base
│   │   ├── config.py      # settings via pydantic-settings
│   │   └── routers/
│   │       ├── events.py  # POST /events, GET /events
│   │       └── users.py   # GET /users/{id}/summary
│   ├── tests/             # pytest (SQLite in-memory)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx                     # layout principal
│   │   ├── api.js                      # client fetch vers l'API
│   │   └── components/
│   │       ├── EventForm.jsx           # formulaire de création avec validation inline
│   │       ├── EventList.jsx           # tableau filtrable (user, type, dates) et paginé
│   │       ├── UserSummary.jsx         # résumé par utilisateur avec barres de progression
│   │       └── Snackbar.jsx            # notifications success/error auto-disparaissantes
│   ├── .dockerignore
│   ├── nginx.conf
│   └── Dockerfile                      # build multi-stage Node → nginx
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Choix techniques

### Backend

**FastAPI** — génération automatique de doc OpenAPI, validation native via Pydantic, mise en place rapide.

**SQLAlchemy 2.0 synchrone** — ORM mature avec une API propre. Le mode async n'apporte de gain que sous forte concurrence simultanée, ce qui dépasse ce périmètre.

**Pas d'Alembic** — les tables sont créées par `Base.metadata.create_all()` au démarrage. Pour un projet de production, Alembic serait le bon choix (historique des migrations, rollback). Les tests utilisent un override de session sur SQLite, ce qui ne nécessite pas de migration.

**JSONB pour payload** — permet d'indexer le contenu JSON côté Postgres si on veut filtrer sur le payload ultérieurement.

### Frontend

**Vite 5 + React 18** — choix de la version stable (Vite 6+ introduit rolldown, un bundler Rust encore expérimental qui causait des échecs de build en Docker). Vite 5 est en production depuis fin 2023 et bien éprouvé.

**Pas de bibliothèque UI** — le design n'est pas noté ; une dépendance supplémentaire alourdit le build sans valeur ajoutée ici. Les styles sont inline avec des constantes partagées.

**Validation côté client** — les erreurs s'affichent uniquement après que l'utilisateur a interagi avec le champ (`touched` state), ce qui évite d'afficher des erreurs agressives au chargement. Un snackbar confirme la création ou signale une erreur API.

### Docker

**Build multi-stage frontend** — l'image finale contient uniquement nginx + les assets statiques compilés, pas Node. Résultat : image ~25 Mo au lieu de ~500 Mo.

**`.dockerignore` sur le frontend** — sans ce fichier, `COPY . .` copierait le `node_modules` local dans le conteneur et écraserait les dépendances installées proprement par npm. C'est un piège courant avec les projets Node en Docker.

**Healthcheck PostgreSQL** — le backend attend que Postgres soit prêt (`pg_isready`) avant de démarrer, ce qui évite les erreurs de connexion au cold start.

**Named volume** — `postgres_data` est déclaré explicitement pour que les données survivent à un `docker compose down`.

---

## Ce qui marche

- [x] `POST /events` avec validation Pydantic (type fermé, payload JSON optionnel, user\_id non vide)
- [x] `GET /events` avec filtres `user_id`, `type`, `created_after`, `created_before` et pagination
- [x] `GET /users/{user_id}/summary` avec total, répartition par type, dates extrêmes
- [x] Frontend : formulaire avec validation inline, snackbar, liste filtrée et paginée, résumé avec barres
- [x] Persistance des données entre redémarrages (volume Docker)
- [x] 13 tests automatisés (pytest, SQLite, sans Postgres requis)

## Ce que je ferais avec plus de temps

- **Authentification** : API key en header pour ne pas exposer l'API ouvertement.
- **Migrations Alembic** : pour gérer les évolutions de schéma sans recréer la base.
- **Index composites** : `(user_id, created_at)` et `(type, created_at)` pour accélérer les filtres sur gros volumes.
- **Tests frontend** : Vitest + React Testing Library sur les composants de validation.
- **CI GitHub Actions** : `pytest` + build Docker à chaque push.
- **Tri configurable** : `sort_by` et `order` (asc/desc) sur `GET /events`.

---

## Usage de l'IA

J'ai utilisé **Claude Code (Anthropic)** intégré à l'éditeur pour ce projet.

**Pour quoi :** génération de la structure initiale, boilerplate SQLAlchemy/FastAPI/Pydantic, composants React, configuration nginx et docker-compose, diagnostic des erreurs de build Docker (Vite 8 instable, node\_modules écrasé par COPY).

**Comment :** en dialogue itératif — je décris le besoin, je relis et valide chaque bloc, je corrige ce qui ne correspond pas à mes choix. Le code produit est relu et compris avant d'être commité.

L'IA accélère le boilerplate ; les choix d'architecture, la structure du repo, la qualité des commits et la documentation restent mes décisions.
