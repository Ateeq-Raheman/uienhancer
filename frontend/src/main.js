import { createApp } from 'vue'
import { resourcesPlugin, pageMetaPlugin, setConfig, frappeRequest } from 'frappe-ui'

import 'frappe-ui/style.css'
import './index.css'
import './data/theme' // applies the saved/system theme before first paint

import App from './App.vue'
import router from './router'

setConfig('resourceFetcher', frappeRequest)

const app = createApp(App)

app.use(router)
app.use(resourcesPlugin)
app.use(pageMetaPlugin)

app.mount('#app')
