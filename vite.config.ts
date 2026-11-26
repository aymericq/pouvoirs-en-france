import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relative : le build fonctionne aussi bien sur GitHub Pages qu'en ouvrant dist/ localement
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 1200 }, // cytoscape pèse ~ 400 kB
})
