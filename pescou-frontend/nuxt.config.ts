// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: process.env.NODE_ENV !== 'production' },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Pescou',
      link: [{ rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    },
  },

  runtimeConfig: {
    apiCoreInternalBase:
      process.env.NUXT_API_CORE_INTERNAL ??
      process.env.NUXT_PUBLIC_API_CORE_BASE ??
      'http://localhost:3001/api',
    apiComercialInternalBase:
      process.env.NUXT_API_COMERCIAL_INTERNAL ??
      process.env.NUXT_PUBLIC_API_COMERCIAL_BASE ??
      'http://localhost:3003/api',
    public: {
      apiCoreBase: process.env.NUXT_PUBLIC_API_CORE_BASE ?? 'http://localhost:3001/api',
      apiComercialBase:
        process.env.NUXT_PUBLIC_API_COMERCIAL_BASE ?? 'http://localhost:3003/api',
    },
  },

  devServer: {
    host: process.env.HOST ?? '0.0.0.0',
    port: parseInt(process.env.PORT ?? '3000', 10),
  },

  vite: {
    server: {
      watch: {
        usePolling: process.env.CHOKIDAR_USEPOLLING === 'true',
        interval: 1000,
      },
      hmr: {
        host: 'localhost',
        port: 3000,
        clientPort: 3000,
      },
    },
  },
})
