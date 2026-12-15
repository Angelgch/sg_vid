FROM node:22-slim AS build
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml ./
# --ignore-scripts: esbuild (solo se usa en desarrollo) no necesita compilar nada aquí
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY tsconfig.json ./
COPY src ./src
RUN pnpm build && pnpm prune --prod --ignore-scripts

FROM node:22-slim
# ffmpeg + python (lo necesita yt-dlp). yt-dlp se baja en su última versión en cada build
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg python3 ca-certificates curl \
 && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
 && chmod a+rx /usr/local/bin/yt-dlp \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
EXPOSE 3001
# Render define PORT solo; el backend ya lo lee. Se actualiza yt-dlp al arrancar (si falla, sigue)
CMD ["sh", "-c", "yt-dlp -U || true; node dist/index.js"]