#!/bin/sh
set -e

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[entrypoint] Aplicando migrations..."
  npx --no-install sequelize-cli db:migrate
fi

if [ "${RUN_SEEDS:-false}" = "true" ]; then
  echo "[entrypoint] Aplicando seeders..."
  npx --no-install sequelize-cli db:seed:all
fi

exec "$@"
