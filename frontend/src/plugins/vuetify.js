import { createVuetify } from 'vuetify'
import { pt } from 'vuetify/locale'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

export default createVuetify({
  locale: { locale: 'pt', messages: { pt } }, // textos da tabela em português
  theme: {
    defaultTheme: 'cyber',
    themes: {
      // cores da identidade da Atlética Cyber: preto, branco e azul
      cyber: {
        dark: true,
        colors: { primary: '#1884BC', secondary: '#38C0F0', background: '#0B0C10', surface: '#15171D' },
      },
    },
  },
})
