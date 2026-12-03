import { defineConfig } from 'vite';

// Configuración de Vite — build estático listo para Cloudflare Pages.
// El comando "npm run build" produce la carpeta dist/ que se despliega
// con "wrangler pages deploy dist" o por conexión Git.
export default defineConfig({
  base: '/',
  css: {
    // Aislado del PostCSS del proyecto padre: este sistema usa CSS puro.
    postcss: {}
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2022',
    cssCodeSplit: true
  },
  server: {
    port: 5173
  }
});
