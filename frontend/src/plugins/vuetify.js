import { createVuetify } from 'vuetify'
import { pt } from 'vuetify/locale'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

export default createVuetify({
  locale: { locale: 'pt', messages: { pt } }, // textos da tabela em português
  theme: {
    defaultTheme: 'cyber',
    themes: {
      // cores da loja
      cyber: {
        dark: true,
        colors: { primary: '#7C4DFF', secondary: '#00E5FF', background: '#0F0F17', surface: '#1A1A26' },
      },
    },
  },
})
