#!/usr/bin/env bash
# Automated production deploy: Neon (optional) + Vercel
# Required env: VERCEL_TOKEN
# Database: set DATABASE_URL OR NEON_API_KEY (creates Neon project automatically)

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

log() { echo -e "${GREEN}==>${NC} $*"; }
err() { echo -e "${RED}ERROR:${NC} $*" >&2; exit 1; }

# ── Validate tokens ──
[[ -n "${VERCEL_TOKEN:-}" ]] || err "VERCEL_TOKEN is not set"

# ── Generate auth secret if missing ──
if [[ -z "${BETTER_AUTH_SECRET:-}" ]]; then
  BETTER_AUTH_SECRET="$(openssl rand -base64 32)"
  log "Generated BETTER_AUTH_SECRET"
fi

# ── Provision Neon database if DATABASE_URL not provided ──
if [[ -z "${DATABASE_URL:-}" ]]; then
  [[ -n "${NEON_API_KEY:-}" ]] || err "Set DATABASE_URL or NEON_API_KEY"
  log "Creating Neon project 'wwn-production'..."
  NEON_RESP=$(curl -sf -X POST 'https://console.neon.tech/api/v2/projects' \
    -H "Authorization: Bearer ${NEON_API_KEY}" \
    -H 'Content-Type: application/json' \
    -H 'Accept: application/json' \
    -d '{"project":{"name":"wwn-production","region_id":"aws-us-east-1"}}')

  PROJECT_ID=$(echo "$NEON_RESP" | python3 -c "import sys,json; print(json.load(sys.stdin)['project']['id'])")
  log "Neon project id: $PROJECT_ID"

  # Get connection URI
  CONN_RESP=$(curl -sf "https://console.neon.tech/api/v2/projects/${PROJECT_ID}/connection_uri?database_name=neondb&role_name=neondb_owner" \
    -H "Authorization: Bearer ${NEON_API_KEY}" \
    -H 'Accept: application/json')
  DATABASE_URL=$(echo "$CONN_RESP" | python3 -c "import sys,json; print(json.load(sys.stdin)['uri'])")
  log "Neon database ready"
fi

# Ensure SSL for production Postgres
if [[ "$DATABASE_URL" != *"sslmode="* ]]; then
  if [[ "$DATABASE_URL" == *"?"* ]]; then
    DATABASE_URL="${DATABASE_URL}&sslmode=require"
  else
    DATABASE_URL="${DATABASE_URL}?sslmode=require"
  fi
fi

export DATABASE_URL

# ── Install Vercel CLI if needed ──
if ! command -v vercel &>/dev/null; then
  log "Installing Vercel CLI..."
  npm install -g vercel@latest
fi

# ── First deploy to discover URL (placeholder auth URLs) ──
log "Deploying to Vercel (initial)..."
export VERCEL_ORG_ID="${VERCEL_ORG_ID:-}"
export VERCEL_PROJECT_ID="${VERCEL_PROJECT_ID:-}"

cd "$ROOT/apps/web"

# Link or create project
if [[ -z "$VERCEL_PROJECT_ID" ]]; then
  vercel link --yes --project wwn --token "$VERCEL_TOKEN" 2>/dev/null || \
    vercel link --yes --token "$VERCEL_TOKEN"
fi

# Push env vars to Vercel (production)
push_env() {
  local name=$1
  local value=$2
  printf '%s' "$value" | vercel env add "$name" production --token "$VERCEL_TOKEN" --force
}

# Temporary URL for first build — Vercel needs DATABASE_URL at build time
push_env "DATABASE_URL" "$DATABASE_URL"
push_env "BETTER_AUTH_SECRET" "$BETTER_AUTH_SECRET"
push_env "NODE_ENV" "production"
push_env "BETTER_AUTH_URL" "${BETTER_AUTH_URL:-https://wwn.vercel.app}"
push_env "NEXT_PUBLIC_APP_URL" "${NEXT_PUBLIC_APP_URL:-https://wwn.vercel.app}"

log "Running production deploy..."
DEPLOY_URL=$(vercel deploy --prod --token "$VERCEL_TOKEN" --yes 2>&1 | tee /tmp/vercel-deploy.log | grep -oE 'https://[a-zA-Z0-9.-]+\.vercel\.app' | tail -1)

if [[ -z "$DEPLOY_URL" ]]; then
  DEPLOY_URL=$(grep -oE 'https://[^ ]+\.vercel\.app' /tmp/vercel-deploy.log | tail -1)
fi

[[ -n "$DEPLOY_URL" ]] || err "Could not determine deploy URL. Check /tmp/vercel-deploy.log"

log "Live URL: $DEPLOY_URL"

# Update auth URLs to match actual deployment URL
push_env "BETTER_AUTH_URL" "$DEPLOY_URL"
push_env "NEXT_PUBLIC_APP_URL" "$DEPLOY_URL"

log "Redeploying with correct auth URLs..."
vercel deploy --prod --token "$VERCEL_TOKEN" --yes

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  WWN is live at: $DEPLOY_URL"
echo "  Health check:  $DEPLOY_URL/api/health"
echo "  Sign up:       $DEPLOY_URL/signup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
