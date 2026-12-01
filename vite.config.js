import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';
import { validateGtmId } from './src/analytics.js';

export default defineConfig(({ mode }) => {
  validateGtmId(loadEnv(mode, process.cwd(), 'VITE_GTM_ID').VITE_GTM_ID || '');
  return {
    plugins: [{
      name: 'legal-directory-redirects',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const match = request.url?.match(/^\/(terms|privacy)(\?.*)?$/);
          if (!match) return next();
          response.writeHead(302, { Location: `/${match[1]}/${match[2] || ''}` });
          response.end();
        });
      },
    }],
    build: {
      rollupOptions: {
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          terms: resolve(import.meta.dirname, 'terms/index.html'),
          privacy: resolve(import.meta.dirname, 'privacy/index.html'),
        },
      },
    },
  };
});
