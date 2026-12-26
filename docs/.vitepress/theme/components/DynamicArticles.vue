<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  limit: { type: Number, default: 0 },
  includeStatic: { type: Boolean, default: false }
})

const STATIC_ARTICLES = [
  { title: '當下即是全部', href: '/posts/present-moment', date: '2026-10-19' },
  { title: '第一篇：博客开张', href: '/posts/hello', date: '2026-10-18' }
]

const dynamic = ref([])
const loaded = ref(false)

onMounted(async () => {
  try {
    const r = await fetch('https://api.wloczlw.tech/api/articles')
    if (r.ok) dynamic.value = (await r.json()).articles || []
  } catch (e) {}
  loaded.value = true
})

const articles = computed(() => {
  const list = dynamic.value.map(a => ({
    title: a.title,
    href: '/article.html?slug=' + encodeURIComponent(a.slug),
    date: (a.created_at || '').slice(0, 10)
  }))
  if (props.includeStatic) list.push(...STATIC_ARTICLES)
  list.sort((x, y) => (y.date || '').localeCompare(x.date || ''))
  return props.limit > 0 ? list.slice(0, props.limit) : list
})
</script>

<template>
  <ul v-if="articles.length" class="dynamic-articles">
    <li v-for="a in articles" :key="a.href">
      <a :href="a.href">{{ a.title }}</a>
      <span class="date">{{ a.date }}</span>
    </li>
  </ul>
</template>

<style scoped>
.dynamic-articles {
  list-style: none;
  padding: 0;
  margin: 16px 0;
}
.dynamic-articles li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  padding: 10px 14px;
  margin: 8px 0;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.dynamic-articles a {
  color: var(--vp-c-text-1);
  font-weight: 500;
  text-decoration: none;
}
.dynamic-articles a:hover {
  color: var(--vp-c-brand-1);
}
.dynamic-articles .date {
  color: var(--vp-c-text-3);
  font-size: 0.85em;
  white-space: nowrap;
}
</style>
