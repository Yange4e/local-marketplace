import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_PROXY_TARGET || 'http://localhost:4001';
  const proxy = { '/api': { target, changeOrigin: true }, '/uploads': { target, changeOrigin: true } };
  return {
    plugins: [react(), ...(mode === 'https' ? [basicSsl()] : [])],
    server: { port: 5174, strictPort: true, proxy },
    preview: { port: 4174, strictPort: true, proxy },
  };
});
