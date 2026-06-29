import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// Build en modo "librería": produce un único JS (IIFE) auto-contenido
// (React incluido) que se puede cargar con <script src="doublechat.js">.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // El servidor de dev (y el preview) corren en el 4000 por defecto.
  // strictPort: falla en vez de saltar a otro puerto si está ocupado.
  server: { port: 4000, strictPort: true },
  preview: { port: 4000, strictPort: true },
  // `process.env.NODE_ENV` se reemplaza estáticamente; el resto de referencias
  // a `process` se cubren con un shim inyectado al inicio del bundle (banner).
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/embed.tsx'),
      name: 'DoubleChat',
      formats: ['iife'],
      fileName: () => 'doublechat.js',
    },
    cssCodeSplit: false,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        banner:
          'globalThis.process = globalThis.process || { env: { NODE_ENV: "production" } };',
      },
    },
  },
});
