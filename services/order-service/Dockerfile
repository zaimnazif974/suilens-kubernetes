FROM oven/bun:1.3-alpine
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile
COPY . .
EXPOSE 3002
CMD ["sh", "-c", "bun run db:push && bun run db:seed && bun run start"]
