FROM nginxinc/nginx-unprivileged:1.28.0-alpine

COPY --chown=101:101 nginx.conf upstreams.conf /etc/nginx/

USER 101:101

EXPOSE 8080 8443

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
