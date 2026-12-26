import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

/**
 * Cấu hình cho Prisma CLI (migrate, studio, seed).
 * Từ Prisma 7, chuỗi kết nối khai ở đây thay vì trong schema.prisma.
 * Lúc ứng dụng chạy thì dùng driver adapter — xem src/prisma/prisma.service.ts
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
});
