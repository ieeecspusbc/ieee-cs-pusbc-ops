import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'icons/icon.svg',
        'logos/ieee-cs-pusbc.png',
        'logos/ieee-pusb.jpg',
        'logos/premier-university.jpg',
        'posters/aiml-bootcamp-2026.jpg',
      ],
      manifest: {
        name: 'IEEE CS PUSBC Studio',
        short_name: 'CS PUSBC',
        description:
          'Minimal Chapter Operations Studio (Minutes, Mail Templates, Official Pad PDF & Treasurer Ledger) for IEEE CS PUSBC',
        theme_color: '#f39c12',
        background_color: '#fafaf8',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        icons: [
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
          'vendor-pdf': ['jspdf', 'html-to-image'],
        },
      },
    },
  },
});
