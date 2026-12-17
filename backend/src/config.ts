import 'dotenv/config';
import path from 'path';

const num = (v: string | undefined, d: number): number => {
  const n = Number(v);
  return v !== undefined && v !== '' && Number.isFinite(n) ? n : d;
};

export const config = {
  port: num(process.env.PORT, 4001),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://marketplace:marketplace@localhost:5433/marketplace',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  maxUploadBytes: num(process.env.MAX_UPLOAD_MB, 8) * 1024 * 1024,
  maxImages: num(process.env.MAX_IMAGES_PER_LISTING, 10),
};
