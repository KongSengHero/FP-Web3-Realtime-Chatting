import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

const BACKEND = 'http://localhost:3000'

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
    // Same origin in dev, so the session cookie just works (no CORS).
    server: {
        proxy: {
            '/api': BACKEND,
            '/uploads': BACKEND,
            '/socket.io': { target: BACKEND, ws: true },
        },
    },
})
