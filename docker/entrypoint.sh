#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "Running database migrations..."
  pnpm db:migrate
else
  echo "WARNING: DATABASE_URL not set — skipping migrations"
fi

echo "Starting WWN..."
exec node apps/web/server.js
