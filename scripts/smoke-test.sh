#!/bin/sh
# Teste de integração / pós deploy do NyxBook, feito só com curl.
#
# Uso:
#   ./scripts/smoke-test.sh [URL_BASE] [--read-only]
#
#   ./scripts/smoke-test.sh                          # stack local: https://localhost:3000
#   ./scripts/smoke-test.sh https://nyxbook.exemplo.com.br --read-only
#   CURL_INSECURE=1 ./scripts/smoke-test.sh https://IP-DA-VM   # certificado autoassinado
#
# Verifica:
#   1. /api/health responde 200 com status "ok" (API e banco no ar);
#   2. o frontend responde em / através do nginx;
#   3. o Grafana responde em /grafana/api/health;
#   4. (fora do --read-only) grava um livro pela API, lê de volta e apaga.
#
# Sai com código diferente de zero na primeira falha, para o pipeline falhar.
set -eu

BASE_URL="${1:-https://localhost:3000}"
BASE_URL="${BASE_URL%/}"
MODE="${2:-}"
# Certificado autoassinado só é aceito no localhost (ou com CURL_INSECURE=1).
# Na URL pública o certificado precisa ser válido.
INSECURE=""
case "$BASE_URL" in
  https://localhost*|https://127.0.0.1*) INSECURE="-k" ;;
esac
[ "${CURL_INSECURE:-0}" = "1" ] && INSECURE="-k"
CURL="curl -sS $INSECURE --max-time 10"

fail() {
  echo "FALHOU: $*" >&2
  exit 1
}

echo "==> Testando $BASE_URL"

echo "--> Aguardando /api/health"
i=0
until health="$($CURL -f "$BASE_URL/api/health" 2>/dev/null)"; do
  i=$((i + 1))
  [ "$i" -ge 30 ] && fail "/api/health não respondeu 200 em 60s"
  sleep 2
done
echo "$health" | grep -q '"status":"ok"' || fail "/api/health sem status ok: $health"
echo "$health" | grep -q '"database":"up"' || fail "banco fora do ar: $health"
echo "    ok: $health"

echo "--> Frontend em /"
code="$($CURL -o /dev/null -w '%{http_code}' "$BASE_URL/")"
[ "$code" = "200" ] || fail "/ respondeu $code"
echo "    ok: HTTP $code"

echo "--> Grafana em /grafana"
i=0
until grafana="$($CURL -f "$BASE_URL/grafana/api/health" 2>/dev/null)"; do
  i=$((i + 1))
  [ "$i" -ge 30 ] && fail "/grafana/api/health não respondeu 200 em 60s"
  sleep 2
done
echo "$grafana" | grep -q '"database": *"ok"' || fail "Grafana sem banco interno: $grafana"
echo "    ok"

if [ "$MODE" = "--read-only" ]; then
  echo "--> Listagem de livros (somente leitura)"
  $CURL -f "$BASE_URL/api/books?limit=1" | grep -q '"meta"' || fail "GET /api/books sem paginação"
  echo "==> Tudo certo"
  exit 0
fi

title="Teste CI $(date +%s)"
echo "--> Gravando livro \"$title\""
created="$($CURL -f -X POST "$BASE_URL/api/books" \
  -H 'Content-Type: application/json' \
  -d "{\"title\":\"$title\",\"author\":\"Pipeline\",\"category\":\"Teste\",\"year\":2026,\"total\":2}")" \
  || fail "POST /api/books"
id="$(echo "$created" | sed -n 's/.*"id":\([0-9]*\).*/\1/p')"
[ -n "$id" ] || fail "resposta do POST sem id: $created"
echo "    ok: id $id"

echo "--> Lendo o livro $id do banco"
read_back="$($CURL -f "$BASE_URL/api/books/$id")" || fail "GET /api/books/$id"
echo "$read_back" | grep -q "\"title\":\"$title\"" || fail "título diferente do gravado: $read_back"
echo "$read_back" | grep -q '"available":2' || fail "disponíveis deveria ser 2: $read_back"
echo "    ok"

echo "--> Apagando o livro de teste"
code="$($CURL -o /dev/null -w '%{http_code}' -X DELETE "$BASE_URL/api/books/$id")"
[ "$code" = "204" ] || fail "DELETE /api/books/$id respondeu $code"
code="$($CURL -o /dev/null -w '%{http_code}' "$BASE_URL/api/books/$id")"
[ "$code" = "404" ] || fail "livro apagado ainda responde $code"
echo "    ok"

echo "==> Tudo certo"
