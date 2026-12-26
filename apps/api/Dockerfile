# syntax=docker/dockerfile:1

# ── Giai đoạn 1: cài dependency (cache riêng để đổi mã nguồn không phải cài lại)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=@bgd/api --include-workspace-root

# ── Giai đoạn 2: biên dịch
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY package.json ./
COPY apps/api ./apps/api
WORKDIR /app/apps/api
RUN npx prisma generate && npm run build

# ── Giai đoạn 3: image chạy thật, chỉ chứa thứ cần thiết
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Không chạy bằng root
RUN addgroup -g 1001 nodejs && adduser -S -u 1001 -G nodejs nestjs

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
# --omit=dev: prisma CLI là optional peer nên KHÔNG bị kéo vào đây,
# image production không chứa CLI lẫn mysql2 (đã kiểm chứng).
RUN npm ci --workspace=@bgd/api --include-workspace-root --omit=dev && npm cache clean --force

COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/src/generated ./apps/api/src/generated
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/prisma.config.ts ./apps/api/

USER nestjs
WORKDIR /app/apps/api
EXPOSE 4000
CMD ["node", "dist/main.js"]
