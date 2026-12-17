import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { config } from './config';
import { AppError } from './lib/errors';
import { authRouter } from './routes/auth';
import { chatsRouter } from './routes/chats';
import { favoritesRouter } from './routes/favorites';
import { listingsRouter } from './routes/listings';
import { adminRouter } from './routes/admin';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((s) => s.trim()) }));
  app.use(express.json({ limit: '100kb' }));

  // загруженные фото: кэшируем надолго, отдаём только как картинки
  app.use('/uploads', express.static(config.uploadDir, {
    maxAge: '30d', immutable: true, index: false, dotfiles: 'deny',
    setHeaders: (res) => { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); },
  }));

  app.get('/api/health', (_q, s) => { s.json({ ok: true, time: new Date().toISOString() }); });
  app.use('/api/auth', authRouter);
  app.use('/api/listings', listingsRouter);
  app.use('/api/favorites', favoritesRouter);
  app.use('/api/conversations', chatsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', (_q, _s, next) => next(new AppError(404, 'NOT_FOUND')));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) return res.status(err.status).json({ error: err.code, details: err.details });
    if (err instanceof ZodError) return res.status(400).json({ error: 'VALIDATION', details: { issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) } });
    if (err instanceof multer.MulterError) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'FILE_TOO_LARGE' : 'UPLOAD_ERROR' });
    const code = (err as { code?: string })?.code;
    if (code === 'P2025') return res.status(404).json({ error: 'NOT_FOUND' });
    if (code === 'P2002') return res.status(409).json({ error: 'CONFLICT' });
    console.error(err);
    return res.status(500).json({ error: 'INTERNAL' });
  });
  return app;
}
