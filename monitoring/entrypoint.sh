#!/bin/sh
# Sobe o Prometheus e o Grafana no mesmo container (o plano gratuito do Railway
# limita o projeto a 5 serviços). Se qualquer um dos dois terminar, o container
# termina junto, para o Railway ou o Docker reiniciá-lo.
set -u

# ---------- Prometheus ----------
sed -e "s|\${API_TARGET}|${API_TARGET}|g" \
    /etc/prometheus/prometheus.yml.template > /var/lib/prometheus/prometheus.yml

prometheus \
  --config.file=/var/lib/prometheus/prometheus.yml \
  --storage.tsdb.path=/var/lib/prometheus/data \
  --storage.tsdb.retention.time="${PROMETHEUS_RETENTION:-7d}" \
  --web.listen-address=:9090 &
prometheus_pid=$!

# ---------- Grafana ----------
# Sem GF_SECURITY_ADMIN_PASSWORD o Grafana usaria admin/admin. Nesse caso ele sobe
# com uma senha aleatória (que ninguém vê) e sem login, até a senha ser definida.
if [ -z "${GF_SECURITY_ADMIN_PASSWORD:-}" ]; then
  echo "[monitoring] GF_SECURITY_ADMIN_PASSWORD não definida: login do Grafana desativado." >&2
  GF_SECURITY_ADMIN_PASSWORD="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  export GF_SECURITY_ADMIN_PASSWORD
  export GF_AUTH_DISABLE_LOGIN_FORM=true GF_AUTH_BASIC_ENABLED=false
fi

/run.sh &
grafana_pid=$!

# Espera só os dois processos principais: o "wait" sem argumentos também esperaria
# os plugins do Grafana, que ficam órfãos e são adotados por este script (PID 1).
stop() {
  kill -TERM "$prometheus_pid" "$grafana_pid" 2>/dev/null
  wait "$prometheus_pid" "$grafana_pid" 2>/dev/null
}

# Vivo = existe e não é zumbi (um filho que terminou fica como zumbi até o wait).
alive() {
  [ -r "/proc/$1/status" ] && ! grep -q '^State:[[:space:]]*Z' "/proc/$1/status"
}

trap 'stop; exit 0' TERM INT

# O "wait -n" do BusyBox espera todos os filhos, então a checagem é por polling.
# O sleep em segundo plano deixa o trap do TERM rodar na hora.
while alive "$prometheus_pid" && alive "$grafana_pid"; do
  sleep 5 &
  wait $!
done

alive "$prometheus_pid" || echo "[monitoring] o Prometheus terminou; encerrando o container." >&2
alive "$grafana_pid" || echo "[monitoring] o Grafana terminou; encerrando o container." >&2
stop
exit 1
