# Build from the project root:
#   docker build -f deploy/Dockerfile -t base-fe .
#   docker run -p 8080:80 base-fe

# ---- build ----
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
# Vite inlines VITE_* vars at build time
ARG VITE_API_URL=""
ARG VITE_APP_TITLE=""
ARG VITE_APP_DESCRIPTION=""
ENV VITE_API_URL=$VITE_API_URL \
    VITE_APP_TITLE=$VITE_APP_TITLE \
    VITE_APP_DESCRIPTION=$VITE_APP_DESCRIPTION
RUN pnpm build

# ---- serve ----
FROM nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
