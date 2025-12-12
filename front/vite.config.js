import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    strategies: 'injectManifest',
    srcDir: 'src',
    filename: 'sw.js',
    registerType: 'autoUpdate',
    injectManifest: {
      globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}']
    },
    manifest: {
      name: 'Control de gastos',
      short_name: 'Control de gastos',
      description: 'Control de gastos',
      theme_color: '#10181e',
      icons: [
        {
          src: '/wallet.svg',
          sizes: '192x192',
          type: 'image/svg+xml'
        },
        {
          src: '/wallet.svg',
          sizes: '512x512',
          type: 'image/svg+xml'
        }
      ]
    }
  })]
})
