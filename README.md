# Piver Events

**Piver Events** est une mini-plateforme dédiée à la collecte et à la consultation d’événements utilisateurs dans un contexte de **livraison de repas**.

L’application permet d’enregistrer les différentes étapes du parcours d’une commande (création, paiement, prise en charge, livraison, annulation) puis d’explorer ces événements à travers une API REST et une interface web.

**Technologies utilisées :** FastAPI · PostgreSQL · React · Docker

---

# Démarrage rapide

## Prérequis

Avant de commencer, assurez-vous d’avoir installé :

* Docker 24 ou supérieur
* Docker Compose V2 (`docker compose version`)

Aucune autre dépendance n’est nécessaire.

## Lancer l’application

```bash
cp .env.example .env
docker compose up --build
```

Les valeurs fournies dans `.env.example` permettent de démarrer le projet sans modification.

### Accès aux services

| Service               | Adresse                    |
| --------------------- | -------------------------- |
| Frontend              | http://localhost:3000      |
| API                   | http://localhost:8000      |
| Documentation Swagger | http://localhost:8000/docs |

> Lors du premier lancement, la compilation du frontend peut prendre environ une minute. Attendez que le backend soit complètement démarré avant d’ouvrir l’application dans votre navigateur.

## Arrêt et redémarrage

```bash
docker compose down
```

Arrête les conteneurs tout en conservant les données.

```bash
docker compose down -v
```

Arrête les conteneurs et supprime également les données PostgreSQL.

```bash
docker compose up
```

Redémarre les services sans reconstruire les images.

---

# Configuration

La configuration repose sur des variables d’environnement centralisées dans le fichier `.env`.

| Variable          | Description                                 | Valeur par défaut                                       |
| ----------------- | ------------------------------------------- | ------------------------------------------------------- |
| `POSTGRES_*`      | Paramètres PostgreSQL                       | Voir `.env.example`                                     |
| `DATABASE_URL`    | Chaîne de connexion utilisée par le backend | Voir `.env.example`                                     |
| `ALLOWED_ORIGINS` | Origines autorisées pour CORS               | `http://localhost:3000`                                 |
| `VITE_API_URL`    | URL de l’API utilisée par le frontend       | `http://localhost:8000`                                 |

---

# API REST

## Endpoints disponibles

| Méthode | Endpoint                   | Description                                            |
| ------- | -------------------------- | ------------------------------------------------------ |
| POST    | `/events`                  | Création d’un événement                                |
| GET     | `/events`                  | Consultation des événements avec filtres et pagination |
| GET     | `/users/{user_id}/summary` | Résumé d’activité d’un utilisateur                     |
| GET     | `/health`                  | Vérification de l’état du service                      |

## Types d’événements pris en charge

| Type                | Description                                |
| ------------------- | ------------------------------------------ |
| `order_placed`      | Une commande a été créée                   |
| `payment_confirmed` | Le paiement a été validé                   |
| `pickup`            | La commande a été récupérée par le livreur |
| `delivered`         | La commande a été livrée                   |
| `cancelled`         | La commande a été annulée                  |

## Exemples d’utilisation

### Création d’un événement

```bash
curl -X POST http://localhost:8000/events \
  -H "Content-Type: application/json" \
  -d '{"user_id":"alice","type":"order_placed","payload":{"restaurant":"Pizza Roma","total":24.90}}'
```

### Consultation des événements d’un utilisateur

```bash
curl "http://localhost:8000/events?user_id=alice"
```

### Filtrage par type et période

```bash
curl "http://localhost:8000/events?type=delivered&created_after=2024-01-01T00:00:00Z&created_before=2024-12-31T23:59:59Z"
```

### Résumé utilisateur

```bash
curl http://localhost:8000/users/alice/summary
```

La documentation interactive complète est disponible via Swagger à l’adresse :

`http://localhost:8000/docs`

---

# Tests

L’ensemble des tests API s’exécute avec **Pytest** et une base **SQLite en mémoire**, ce qui évite de dépendre d’une instance PostgreSQL.

```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v
```

Ou directement depuis Docker :

```bash
docker compose run --rm backend pytest tests/ -v
```

Les tests couvrent notamment :

* Création d’événements
* Validation des types autorisés
* Filtres par utilisateur, type et période
* Pagination
* Résumé utilisateur
* Isolation des données entre utilisateurs
* Gestion des erreurs (404)

---

# Organisation du projet

Le dépôt est structuré de manière à séparer clairement les responsabilités entre le backend et le frontend :

```text
backend/
 ├── app/
 ├── tests/
 ├── requirements.txt
 └── Dockerfile

frontend/
 ├── src/
 ├── nginx.conf
 └── Dockerfile

docker-compose.yml
.env.example
README.md
```

Cette organisation facilite la maintenance du projet et l’évolution indépendante de chaque couche applicative.

---

# Choix techniques

## Backend

### FastAPI

FastAPI a été retenu pour sa rapidité de mise en œuvre, sa validation native via Pydantic et la génération automatique de la documentation OpenAPI.

### SQLAlchemy 2.0

L’application utilise SQLAlchemy dans sa version synchrone. Cette approche reste simple à maintenir et parfaitement adaptée au volume attendu pour ce projet.

### Création automatique des tables

Afin de limiter la complexité du périmètre, les tables sont créées automatiquement au démarrage via :

```python
Base.metadata.create_all()
```

Dans un environnement de production, l’utilisation d’Alembic serait recommandée pour gérer les migrations de schéma.

### Payload JSONB

Le contenu complémentaire des événements est stocké dans un champ JSONB PostgreSQL, permettant d’envisager ultérieurement des recherches ou indexations avancées.

## Frontend

### React 18 + Vite 5

Le frontend repose sur React 18 et Vite 5, une combinaison moderne offrant des temps de développement rapides et une excellente stabilité.

### Interface légère

Aucune bibliothèque UI externe n’a été ajoutée afin de conserver une base de code simple et un temps de build réduit.

### Validation utilisateur

La validation des formulaires est effectuée côté client et les erreurs ne sont affichées qu’après interaction avec les champs concernés, afin d’améliorer l’expérience utilisateur.

## Docker

### Build multi-stage

Le frontend est construit en plusieurs étapes afin que l’image finale ne contienne que Nginx et les fichiers statiques générés.

### Docker optimisé

L’utilisation d’un `.dockerignore` évite l’inclusion accidentelle du dossier `node_modules` dans les images de build.

### Healthcheck PostgreSQL

Le backend attend que PostgreSQL soit opérationnel avant son démarrage, réduisant ainsi les erreurs liées à l’ordre de lancement des services.

### Persistance des données

Les données sont stockées dans un volume Docker dédié afin d’être conservées entre les redémarrages des conteneurs.

---

# Fonctionnalités réalisées

✅ Création d’événements avec validation des données

✅ Consultation des événements avec filtres et pagination

✅ Résumé statistique par utilisateur

✅ Interface web permettant la création et la consultation des événements

✅ Persistance des données via Docker Volume

✅ Documentation OpenAPI générée automatiquement

✅ Suite de tests automatisés couvrant les principaux scénarios métier

---

# Améliorations envisageables

Si le projet devait évoluer vers un environnement plus proche de la production, plusieurs axes d’amélioration pourraient être envisagés :

* Mise en place d’une authentification (API Key ou JWT)
* Ajout d’index optimisés pour les recherches volumineuses
* Couverture du frontend par des tests automatisés
* Intégration continue avec GitHub Actions
* Tri dynamique des résultats (`sort_by`, `order`)

---
