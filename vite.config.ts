import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  const base = process.env.VITE_BASE_PATH ?? '/';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Serves node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs at
      // `${base}maplibre-gl-worker.mjs` in dev and copies it into dist/ on
      // build, so the worker URL works at the domain root *and* under a
      // sub-path deployment. Do not remove.
      {
        name: 'maplibre-worker',
        apply: 'serve',
        configureServer(server) {
          const workerPath = path.resolve(
            projectRoot,
            'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs'
          );
          server.middlewares.use(`${base}maplibre-gl-worker.mjs`.replace('//', '/'), (req, res, next) => {
            if (!fs.existsSync(workerPath)) {
              next();
              return;
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            fs.createReadStream(workerPath).pipe(res);
          });
        },
      },
      {
        name: 'copy-maplibre-worker',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(projectRoot, 'dist');
          const workerSrc = path.resolve(
            projectRoot,
            'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs'
          );
          const workerDest = path.resolve(distDir, 'maplibre-gl-worker.mjs');
          if (fs.existsSync(distDir) && fs.existsSync(workerSrc)) {
            fs.copyFileSync(workerSrc, workerDest);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': projectRoot,
      },
    },
    build: {
      // MapLibre is deliberately split into its own 300 kB (gzip) chunk that
      // only loads when the atlas is reached, so the 500 kB warning is noise.
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('maplibre-gl')) return 'maplibre';
            if (id.includes('node_modules/react') || id.includes('node_modules/motion')) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // Preview/proxy hosts are arbitrary subdomains, so accept them. The dev
      // server is never the production entry point.
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
