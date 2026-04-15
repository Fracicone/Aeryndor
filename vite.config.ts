import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Configurazione Vite per Aeryndor World Explorer
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Alias per import puliti (@/components, @/types, etc.)
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Assicura che le immagini large (mappe) siano gestite correttamente
  assetsInclude: ['**/*.jpg', '**/*.png', '**/*.docx'],
  server: {
    port: 5173,
    open: false,
  },
})
