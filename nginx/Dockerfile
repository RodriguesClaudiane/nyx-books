FROM nginxinc/nginx-unprivileged:1.28.0-alpine

# Remove o site padrão da imagem: quem ocupa a porta 8080 é o servers/*.conf.
USER root
RUN rm -f /etc/nginx/conf.d/default.conf

COPY --chown=101:101 nginx.conf proxy-locations.conf /etc/nginx/
COPY --chown=101:101 servers /etc/nginx/servers
COPY --chown=101:101 templates /etc/nginx/templates

# Valores do Compose. No Railway, o serviço sobrescreve NGINX_SERVERS e os *_UPSTREAM
# (veja templates/gateway.conf.template).
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1 \
    NGINX_SERVERS=compose \
    API_UPSTREAM=api:9000 \
    FRONTEND_UPSTREAM=frontend:8080 \
    GRAFANA_UPSTREAM=monitoring:3000

USER 101:101

EXPOSE 8080 8443

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
