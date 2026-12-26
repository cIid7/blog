import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import BlogBackend from './components/BlogBackend.vue'
import DynamicArticles from './components/DynamicArticles.vue'
import DynamicArticle from './components/DynamicArticle.vue'
import BgMusic from './components/BgMusic.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-after': () => h(BlogBackend),
      'layout-bottom': () => h(BgMusic)
    })
  },
  enhanceApp({ app }) {
    app.component('DynamicArticles', DynamicArticles)
    app.component('DynamicArticle', DynamicArticle)
  }
}
