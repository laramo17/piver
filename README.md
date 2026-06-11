# Piver Events

Mini-plateforme d'ingestion et de lecture d'événements utilisateur.
Stack : FastAPI · PostgreSQL · React · Docker.

---

## Lancer le projet

### Prérequis

- Docker ≥ 24 et Docker Compose V2 (`docker compose version`)
- Aucune dépendance locale à installer (tout est conteneurisé)

### Démarrage en une commande

```bash
cp .env.example .env          # adapter les valeurs si besoin
docker compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3000        |
| API      | http://localhost:8000        |
| Docs API | http://localhost:8000/docs   |

> **Note** : au premier lancement, le build de l'image frontend (~1 min) est plus long que les services db et backend. La page sera disponible dès que le build est fini.

### Arrêter / relancer

```bash
docker compose down          # arrête les conteneurs (données conservées)
docker compose down -v       # arrête + supprime le volume postgres
docker compose up            # relance sans rebuild
```

### Variables d'environnement

Voir `.env.example` pour la liste complète. Les valeurs par défaut permettent
de lancer le projet sans modification.

| Variable | Rôle | Défaut |
|---|---|---|
| `POSTGRES_*` | Configuration PostgreSQL | voir `.env.example` |
| `DATABASE_URL` | URL de connexion pour le backend | `postgresql://piver:piverpassword@db:5432/piver_events` |
| `ALLOWED_ORIGINS` | CORS origins autorisées | `http://localhost:3000` |
| `VITE_API_URL` | URL de l'API vue depuis le navigateur | `http://localhost:8000` |

---

## API — Référence rapide

```
POST   /events                      Créer un événement
GET    /events?user_id=&type=&limit=&offset=   Lister (filtré, paginé)
GET    /users/{user_id}/summary     Résumé d'activité utilisateur
GET    /health                      Healthcheck
```

**Exemple curl :**
```bash
# Créer un événement
curl -X POST http://localhost:8000/events \
  -H "Content-Type: application/json" \
  -d '{"user_id": "alice", "type": "login"}'

# Résumé utilisateur
curl http://localhost:8000/users/alice/summary
```

Types d'événements acceptés : `login`, `logout`, `transaction`, `signup`, `report`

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
│   │   ├── App.jsx             # layout principal
│   │   ├── api.js              # client fetch vers l'API
│   │   └── components/
│   │       ├── EventForm.jsx   # formulaire de création
│   │       ├── EventList.jsx   # tableau filtrable et paginé
│   │       └── UserSummary.jsx # résumé par utilisateur
│   ├── nginx.conf
│   └── Dockerfile              # build multi-stage Node → nginx
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Choix techniques

### Backend

**FastAPI** — framework choisi pour sa génération automatique de doc OpenAPI,
sa validation native via Pydantic, et sa rapidité de mise en place.

**SQLAlchemy 2.0** (mode synchrone) — ORM mature avec une API propre.
J'ai préféré le mode synchrone à asyncio pour rester simple : le gain de
performance de l'async n'est pertinent qu'avec des dizaines de requêtes
simultanées, ce qui ne correspond pas à ce périmètre.

**Pas d'Alembic** — la table est créée par `Base.metadata.create_all()` au
démarrage. Pour un projet de production, Alembic serait le bon choix (historique
des migrations, rollback). À cette échelle, l'init automatique suffit et
simplifie le démarrage.

**JSONB pour payload** — permet d'indexer le champ JSON côté Postgres si besoin
de filtrer sur son contenu plus tard. Les tests utilisent SQLite (JSON classique)
via un override de session.

### Frontend

**Vite + React** — choix évident pour sa rapidité de bootstrap et son HMR.
Pas de bibliothèque UI (pas de Tailwind, pas de MUI) : le design n'est pas noté
et une dépendance de plus alourdit inutilement le build.

**Pas de gestionnaire d'état global** — un simple `refreshKey` en prop suffit
pour synchroniser le formulaire et la liste. Redux ou Zustand ajouteraient de la
complexité sans bénéfice à cette échelle.

### Docker

**Build multi-stage pour le frontend** — l'image finale ne contient que nginx +
les assets statiques, pas Node. Résultat : image ~25 Mo au lieu de ~500 Mo.

**Healthcheck sur PostgreSQL** — le backend attend que Postgres soit prêt
(`pg_isready`) avant de démarrer, évitant les erreurs de connexion au cold start.

**Named volume** — `postgres_data` est déclaré explicitement pour que les données
survivent à un `docker compose down`.

---

## Ce qui marche

- [x] `POST /events` avec validation des types et du payload JSON
- [x] `GET /events` avec filtres `user_id` et `type`, pagination `limit/offset`
- [x] `GET /users/{user_id}/summary` avec total, répartition, dates extrêmes
- [x] Frontend : formulaire de création, liste filtrée + paginée, résumé utilisateur
- [x] Persistance des données entre redémarrages (volume Docker)
- [x] Configuration 100 % par variables d'environnement
- [x] Suite de tests (11 tests, tous passants)

## Ce qui manque / ce que je ferais avec plus de temps

- **Authentification** : même basique (API key en header), pour ne pas exposer
  l'API ouvertement.
- **Migrations Alembic** : pour gérer les évolutions de schéma sans recréer la
  base.
- **Index composites** : un index sur `(user_id, type)` et sur `(user_id, created_at)`
  accélérerait les requêtes fréquentes sur de gros volumes.
- **Tests frontend** : Vitest + React Testing Library pour les composants critiques.
- **CI** : GitHub Actions pour lancer les tests à chaque push.
- **Filtres supplémentaires** : plage de dates (`created_after`, `created_before`),
  tri configurable.

---

## Usage de l'IA

J'ai utilisé **Claude Code (Anthropic)** pour ce projet — l'outil est intégré à
mon éditeur.

**Pour quoi :** génération de la structure initiale des fichiers, boilerplate
SQLAlchemy/FastAPI/Pydantic, composants React (EventList, EventForm, UserSummary),
configuration nginx et docker-compose.

**Comment :** en dialogue itératif — je décris le besoin, je relis et valide
chaque bloc, je corrige ce qui ne correspond pas à mes choix (ex : mode sync vs
async, pas d'Alembic, pas de lib UI). Le code produit est relu et compris avant
d'être commité.

L'IA accélère la production du boilerplate ; les choix d'architecture, la
structure du repo, la qualité des messages de commit et la documentation restent
mes décisions.
