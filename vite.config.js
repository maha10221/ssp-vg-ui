import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

const config = JSON.parse(fs.readFileSync('./public/config.json', 'utf-8'))
const API_DOMAIN = config.API_DOMAIN

export default defineConfig({
  plugins: [react()],

  base: '/ServiceProviderOnboarding/',

  server: {
    proxy: {
      '/pricemodel': {
        target: 'https://varadhi.digitaltrusttech.com',
        changeOrigin: true,
        secure: false,
      },
      '/spp-backend': {
        target: 'https://varadhi.digitaltrusttech.com',
        changeOrigin: true,
        secure: false,
      }
    }

  }
});
