# Vite로 프론트엔드를 빌드해 dist/에 저장합니다.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY index.html vite.config.js ./
COPY public/ ./public/
COPY src/ ./src/
RUN yarn build

# 빌드 결과를 Nginx로 제공합니다.
FROM nginx:1.30-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80 443
