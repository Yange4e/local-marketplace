import { config } from './config';
import { createApp } from './app';
import { prisma } from './db';

async function main() {
  await prisma.$queryRaw`SELECT 1`; // быстрая проверка подключения к PostgreSQL
  createApp().listen(config.port, '0.0.0.0', () => {
    console.log(`Local Market API → http://localhost:${config.port}/api/health`);
    if (config.jwtSecret.startsWith('dev-only')) console.warn('[!] JWT_SECRET не задан: используется небезопасный ключ для разработки');
  });
}
main().catch((e) => {
  console.error('Не удалось подключиться к PostgreSQL. Запущена ли БД (docker compose up -d) и применены ли миграции (npm run db:setup)?\n', e.message);
  process.exit(1);
});
