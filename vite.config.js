import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Uma entrada por view: cada .html vira uma página em public/ (o Nginx serve /login -> login.html)
const PAGES = ['index', 'login', 'users', 'profile', 'picture', 'addresses', 'courses', 'enrollment', 'search', 'chat']

// No modo HMR o Vite atende o navegador direto: /api e /socket.io são repassados ao Nginx (mesmo caminho da produção)
const proxyTarget = process.env.VITE_PROXY_TARGET ?? 'http://nginx-container:80'

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    server: {
        host: true,
        port: 5173,
        proxy: {
            '/api': { target: proxyTarget, changeOrigin: true },
            '/socket.io': { target: proxyTarget, changeOrigin: true, ws: true }
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(
                PAGES.map((page) => [page, path.resolve(__dirname, 'resources', `${page}.html`)])
            ),
            output: {
                assetFileNames: 'assets/[name].[hash][extname]',
                entryFileNames: 'assets/[name].[hash].js',
                chunkFileNames: 'assets/[name].[hash].js'
            }
        }
    }
})
