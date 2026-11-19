import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import { vTidy } from './directives/tidy'
import './style.css'

const app = createApp(App)

app.directive('tidy', vTidy)
app.use(router)
app.mount('#app')
