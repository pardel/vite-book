import DefaultTheme from 'vitepress/theme-without-fonts'
import type { Theme } from 'vitepress'
import '@fontsource-variable/overpass'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import Layout from './Layout.vue'
import Quiz from './components/Quiz.vue'
import Review from './components/Review.vue'
import Track from './components/Track.vue'
import RouteMap from './components/RouteMap.vue'
import MyProgress from './components/MyProgress.vue'
import Settings from './components/Settings.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Quiz', Quiz)
    app.component('Review', Review)
    app.component('Track', Track)
    app.component('RouteMap', RouteMap)
    app.component('MyProgress', MyProgress)
    app.component('Settings', Settings)
  },
} satisfies Theme
