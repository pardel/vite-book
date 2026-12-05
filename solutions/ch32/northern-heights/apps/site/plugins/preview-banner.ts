import type { Plugin } from 'vite-plus'

/**
 * A banner across the top of every page while the site is being written:
 * the times are not final until opening day. Only in the dev server. The
 * public site never shows it.
 */
export function previewBanner(): Plugin {
  return {
    name: 'northern-heights:preview-banner',
    apply: 'serve',
    transformIndexHtml() {
      return [
        {
          tag: 'p',
          attrs: { class: 'preview' },
          children: 'Preview: these times are not final.',
          injectTo: 'body-prepend',
        },
      ]
    },
  }
}
