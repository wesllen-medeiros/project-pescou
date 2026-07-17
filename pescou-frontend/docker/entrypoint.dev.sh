#!/bin/sh
set -e

if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null)" ]; then
  echo "Instalando dependências..."
  npm ci
fi

echo "Iniciando Nuxt em modo dev (hot-reload)..."
exec npm run dev
