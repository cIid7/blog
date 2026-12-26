import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import BlogBackend from './components/BlogBackend.vue'
import DynamicArticles from './components/DynamicArticles.vue'
import DynamicArticle from './components/DynamicArticle.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-after': () => h(BlogBackend)
    })
  },
  enhanceApp({ app }) {
    app.component('DynamicArticles', DynamicArticles)
    app.component('DynamicArticle', DynamicArticle)
  }
}
