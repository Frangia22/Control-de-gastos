import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [react(), VitePWA({
    strategies: 'injectManifest',
    injectManifest: {
      swSrc: 'src/sw.js',
      swDest: 'public/sw.js'
    },
    registerType: 'autoUpdate',
    devOptions: {
      enabled: true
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
