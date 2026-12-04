// The handbook's theme: VitePress's default theme, plus the railway's own
// components, registered so that any page can use them by name.
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import SignalAspect from './components/SignalAspect.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('SignalAspect', SignalAspect)
  },
} satisfies Theme
