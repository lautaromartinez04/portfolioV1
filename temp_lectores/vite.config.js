import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import packageJson from './package.json'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3031
  },
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  define: {
    '__APP_VERSION__': JSON.stringify(packageJson.version),
  }
})
