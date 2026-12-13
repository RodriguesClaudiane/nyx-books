#!/bin/sh
# Gera um certificado autoassinado para usar o NyxBook em https://localhost.
# Uso: ./scripts/gen-dev-certs.sh   (use --force para gerar de novo)
set -eu

CERT_DIR="$(cd "$(dirname "$0")/.." && pwd)/nginx/certs"
mkdir -p "$CERT_DIR"

if [ -f "$CERT_DIR/fullchain.pem" ] && [ -f "$CERT_DIR/privkey.pem" ] && [ "${1:-}" != "--force" ]; then
  echo "Certificados já existem em $CERT_DIR (use --force para gerar de novo)."
  exit 0
fi

openssl req -x509 -nodes -newkey rsa:2048 -days 825 \
  -keyout "$CERT_DIR/privkey.pem" \
  -out "$CERT_DIR/fullchain.pem" \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# O nginx do container roda como o usuário 101 e precisa ler a chave.
# Só serve para desenvolvimento: não use este certificado em produção.
chmod 644 "$CERT_DIR/privkey.pem" "$CERT_DIR/fullchain.pem"
echo "Certificados gerados em $CERT_DIR"
