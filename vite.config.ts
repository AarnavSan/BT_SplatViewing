import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Expose to network for phone testing
    // For HTTPS (required for WebXR on phones), either:
    // 1. Use ngrok: npx ngrok http 5173
    // 2. Generate certs with mkcert and uncomment below:
    // https: {
    //   key: fs.readFileSync('./localhost-key.pem'),
    //   cert: fs.readFileSync('./localhost.pem'),
    // },
  },
})