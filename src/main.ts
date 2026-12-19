import Vue from 'vue'
import '@mdi/font/css/materialdesignicons.min.css'
import './styles.css'
import App from './App.vue'
import { watchForNewBuild } from './autoReload'
import { tap } from './directives/tap'
import { start } from './ha/store'

Vue.directive('tap', tap)

new Vue({ render: (h) => h(App) }).$mount('#app')

start()
watchForNewBuild()
