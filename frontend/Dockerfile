# Build the React app, then serve the static files with nginx.
FROM node:24-alpine AS build

# Overridable npm registry (e.g. a local mirror where registry.npmjs.org is unreachable)
ARG NPM_REGISTRY=https://registry.npmjs.org/

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm config set registry "$NPM_REGISTRY" \
    && npm ci --no-audit --no-fund

COPY . .
RUN NODE_OPTIONS=--max-old-space-size=2048 npm run build


FROM nginx:1.28-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/config.js.template /etc/frontend/config.js.template
# Runs before nginx starts: writes /usr/share/nginx/html/config.js from the environment.
COPY docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
RUN chmod +x /docker-entrypoint.d/40-runtime-config.sh

COPY --from=build /app/dist /usr/share/nginx/html

# Browser-reachable URL of main_api, e.g. http://203.0.113.10:8080 (the API is called from the user's browser)
ENV API_BASE_URL=http://localhost:8000
ENV WS_URL=

EXPOSE 80
