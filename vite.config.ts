import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Budget-planner/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/recharts/')) return 'recharts'
          if (id.includes('/node_modules/victory-vendor/')) return 'chart-math'
          if (/\/node_modules\/d3-[^/]+\//.test(id)) return 'd3-vendor'
        },
      },
    },
  },
})
