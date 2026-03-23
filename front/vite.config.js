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
      name: 'FinanceTracking',
      short_name: 'Finance',
      description: 'Controlá tus ingresos, egresos y balance mensual. Gestión de múltiples cuentas y billeteras virtuales.',
      theme_color: '#16a34a',
      background_color: '#020617',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      orientation: 'portrait',
      categories: ['finance', 'productivity'],
      lang: 'es',
      icons: [
        {
          src: '/wallet.svg',
          sizes: '192x192',
          type: 'image/svg+xml',
          purpose: 'any'
        },
        {
          src: '/wallet.svg',
          sizes: '512x512',
          type: 'image/svg+xml',
          purpose: 'maskable'
        }
      ]
    }
  })]
})
