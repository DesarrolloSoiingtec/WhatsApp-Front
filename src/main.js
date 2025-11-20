import { createApp } from 'vue'
import App from './App.vue'
import { registerPlugins } from '@core/utils/plugins'
import configurePerfectScrollbar from '@/plugins/perfect-scrollbar'

// Styles
import '@core/scss/template/index.scss'
import '@styles/styles.scss'
import '@/assets/styles/sidebar-fix.css'

// Create vue app
const app = createApp(App)


// Register plugins
registerPlugins(app)

// Configurar Perfect Scrollbar con los event listeners pasivos
configurePerfectScrollbar(app)

// Mount vue app
app.mount('#app')
