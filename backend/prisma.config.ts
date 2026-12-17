import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7: адрес БД задаётся здесь (а не в schema.prisma)
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://marketplace:marketplace@localhost:5433/marketplace',
  },
});
