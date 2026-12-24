import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

function blockPrivateData(): Plugin {
  return {
    name: 'block-private-data',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawPath = req.url?.split('?')[0] ?? ''
        let path = rawPath
        try {
          path = decodeURIComponent(rawPath)
        } catch {
          /* path malformato: usa quello grezzo */
        }
        const segments = path.split('/').filter(Boolean)
        if (segments.includes('data')) {
          res.statusCode = 403
          res.end('Forbidden')
          return
        }
        next()
      })
    },
  }
}

function wasmOnlyRuntime(): Plugin {
  return {
    name: 'lavagna:wasm-only-runtime',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const file of Object.keys(bundle)) {
        if (/ort-wasm-simd-threaded-[^/]*\.wasm$/.test(file)) delete bundle[file]
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    blockPrivateData(),
    wasmOnlyRuntime(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
      '@lavagna': fileURLToPath(new URL('./packages/lavagna/src', import.meta.url)),
    }
  },
  server: {
    host: true,
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        'data/**',
        '**/data/**',
        '**/*.db',
        '**/*.sqlite',
        '**/*.sqlite3',
      ],
    },
    proxy: {
      '/api': {
        target: process.env.API_URL ?? 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  }
})
