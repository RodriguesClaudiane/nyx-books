# Prometheus e Grafana numa imagem só: o plano gratuito do Railway limita o projeto
# a 5 serviços (Postgres, API, front, Nginx e este).
FROM prom/prometheus:v3.17.0 AS prometheus

FROM grafana/grafana:13.4.0

USER root
COPY --from=prometheus /bin/prometheus /bin/promtool /usr/local/bin/
RUN mkdir -p /etc/prometheus /var/lib/prometheus/data \
 && chown -R 472:0 /var/lib/prometheus

COPY prometheus.yml.template /etc/prometheus/
COPY provisioning /etc/grafana/provisioning
COPY dashboards /etc/grafana/dashboards
COPY --chmod=755 entrypoint.sh /monitoring-entrypoint.sh

# Prometheus: endereço da API (no Railway, <serviço>.railway.internal:9000).
# Grafana: servido em /grafana atrás do Nginx. GF_SERVER_ROOT_URL precisa ser a URL
# pública (o Grafana confere a origem dos formulários): no Railway o serviço sobrescreve.
ENV API_TARGET=api:9000 \
    PROMETHEUS_URL=http://localhost:9090 \
    GF_SERVER_ROOT_URL=https://localhost:3000/grafana/ \
    GF_SERVER_SERVE_FROM_SUB_PATH=true \
    GF_USERS_ALLOW_SIGN_UP=false \
    GF_AUTH_ANONYMOUS_ENABLED=false \
    GF_ANALYTICS_REPORTING_ENABLED=false \
    GF_ANALYTICS_CHECK_FOR_UPDATES=false \
    GF_NEWS_NEWS_FEED_ENABLED=false

USER 472
EXPOSE 3000 9090

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD wget -q -O /dev/null http://127.0.0.1:9090/-/healthy \
   && wget -q -O /dev/null http://127.0.0.1:3000/grafana/api/health || exit 1

ENTRYPOINT ["/monitoring-entrypoint.sh"]
