# 2 Dudes API — Server Setup Guide

Deploy the shared API service on the dedicated server (same host as Authentik).

## Prerequisites

- Docker & Docker Compose installed on the server
- PostgreSQL running on port 5433 (the existing `twodudes` database)
- Git access to the repo

## 1. Clone the Repo

SSH into the server and clone:

```bash
ssh user@100.86.237.6
cd /opt
git clone <repo-url> 2dudes-api
cd 2dudes-api
```

## 2. Configure Environment

```bash
cd docker
cp .env.example .env
nano .env
```

Fill in the real values:

| Variable | Description |
|---|---|
| `DB_PASS` | Password for the `twodudes` PostgreSQL user |
| `DB_HOST` | `host.docker.internal` (accesses host Postgres from inside Docker) |
| `DB_PORT` | `5433` (or wherever Postgres listens) |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `POKEMON_TCG_API_KEY` | Optional, get from https://pokemontcg.io |

## 3. Run the Database Migration

Before starting the container, push the schema to the existing database. You can do this from inside a temporary build container:

```bash
cd /opt/2dudes-api
docker build -t 2dudes-api:latest .
docker run --rm \
  --add-host=host.docker.internal:host-gateway \
  -e DATABASE_URL="postgresql://twodudes:YOUR_PASSWORD@host.docker.internal:5433/twodudes" \
  2dudes-api:latest \
  npx prisma db push
```

This will add the new tables (locations, purchases, collections, etc.) without affecting existing data.

## 4. Start the Stack

```bash
cd /opt/2dudes-api/docker
docker compose up -d
```

Wait for the health check to pass:

```bash
docker compose ps
# Should show "healthy" after ~30 seconds
```

## 5. Verify

```bash
curl http://localhost:4000/api/v1/health
# {"data":{"status":"ok","version":"1.0.0",...},"meta":{"requestId":"..."}}

curl http://localhost:4000/api/v1/cards?limit=3
# Should return existing cards from the database
```

## 6. Create the First Admin API Key

Since no keys exist yet, bootstrap one directly via the database:

```bash
# Generate a key
API_KEY="2dg_$(openssl rand -hex 16)"
echo "Save this key (shown only once): $API_KEY"

# Hash it
HASH=$(echo -n "$API_KEY" | sha256sum | awk '{print $1}')
PREFIX=$(echo "$API_KEY" | cut -c1-12)

# Insert into the database
docker run --rm \
  --add-host=host.docker.internal:host-gateway \
  -e DATABASE_URL="postgresql://twodudes:YOUR_PASSWORD@host.docker.internal:5433/twodudes" \
  postgres:16-alpine \
  psql "postgresql://twodudes:YOUR_PASSWORD@host.docker.internal:5433/twodudes" -c \
  "INSERT INTO api_keys (id, name, prefix, hash, permissions, created_at) VALUES (gen_random_uuid(), 'admin-bootstrap', '$PREFIX', '$HASH', '{admin}', now());"
```

Then test authenticated endpoints:

```bash
curl -H "X-API-Key: $API_KEY" http://localhost:4000/api/v1/admin/keys
```

From here you can use `POST /api/v1/admin/keys` to create more keys with scoped permissions.

## 7. Nginx Reverse Proxy (Optional)

If you want `api.2dudesguild.com` to point to the API:

```nginx
server {
    listen 80;
    server_name api.2dudesguild.com;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then grab an SSL cert:

```bash
sudo certbot --nginx -d api.2dudesguild.com
```

## 8. Updating

To deploy a new version:

```bash
cd /opt/2dudes-api
git pull
cd docker
docker compose up -d --build
```

## 9. Logs

```bash
docker compose logs -f api
```

## Swagger Docs

Once running, OpenAPI documentation is available at:

```
http://localhost:4000/docs
```
