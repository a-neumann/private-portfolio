FROM oven/bun:1.4.4 AS install
WORKDIR /app
COPY package.json bun.lock ./
COPY submit-backend/package.json submit-backend/package.json
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4.4-slim
WORKDIR /app
COPY --from=install /app/node_modules ./node_modules
COPY --from=install /app/submit-backend/node_modules ./submit-backend/node_modules
COPY submit-backend ./submit-backend
USER bun
ENV PORT=8080
EXPOSE 8080
CMD ["bun", "submit-backend/src/server.ts"]
