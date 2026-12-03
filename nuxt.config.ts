import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-29',
  devtools: { enabled: false },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ',
      htmlAttrs: {
        lang: 'lo',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Lao+Looped:wght@100;200;300;400;500;600&display=swap',
        },
      ],
    },
  },

  css: [
    '@mdi/font/css/materialdesignicons.css',
    '~/assets/css/main.css',
  ],

  runtimeConfig: {
    public: {
      // Automatically overridable via NUXT_PUBLIC_API env var
      api: 'http://localhost:9000/api/v1',
    },
  },

  modules: [
    '@pinia/nuxt',
  ],

  sourcemap: false,

  vite: {
    plugins: [
      tailwindcss(),
    ],
    build: {
      rolldownOptions: {
        checks: {
          pluginTimings: false,
        },
      },
    },
  },

  devServer: {
    host: '0.0.0.0',
  },

  typescript: {
    strict: false,
    typeCheck: false,
  },
})
