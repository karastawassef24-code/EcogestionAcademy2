# Backend

Le backend est dans:

```text
backend/server.js
```

Il sert le frontend et expose les routes API.

## Stockage

Par defaut, le backend utilise:

```text
backend/data
```

En production, configure:

```text
DATA_DIR=/var/data
```

Les PDF ajoutes par l'admin sont enregistres dans:

```text
DATA_DIR/documents
```

## Routes publiques

- `GET /api/bootstrap`
- `GET /api/subjects`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/password/request`
- `POST /api/password/confirm`

## Routes eleve connecte

- `GET /api/me`
- `PATCH /api/me`
- `GET /api/documents`
- `GET /api/files/documents/:id`
- `POST /api/premium-requests`
- `GET /api/chats`
- `POST /api/chats`
- `POST /api/security-alerts`

## Routes admin

Toutes les routes admin exigent une session admin.

- `GET /api/admin/summary`
- `POST /api/admin/documents`
- `PATCH /api/admin/requests/:id`
- `PATCH /api/admin/users/:id`
- `POST /api/admin/chats`
