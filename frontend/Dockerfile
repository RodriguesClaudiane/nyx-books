# ---------- dev (docker-compose.override.yml) ----------
# Só as dependências; o código é montado em volume e o Vite atualiza o navegador (HMR).
FROM node:24.12.0-alpine3.22 AS dev
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
EXPOSE 5173
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --retries=5 \
  CMD wget -q -O /dev/null http://127.0.0.1:5173/ || exit 1
CMD ["npm", "run", "dev"]

# ---------- build ----------
FROM node:24.12.0-alpine3.22 AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- runtime (produção) ----------
FROM nginxinc/nginx-unprivileged:1.28.0-alpine

COPY --chown=101:101 --from=build /app/dist /usr/share/nginx/html

USER 101:101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
