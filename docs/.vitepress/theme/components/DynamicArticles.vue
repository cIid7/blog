<script setup>
import { ref, onMounted } from 'vue'
const articles = ref([])
onMounted(async () => {
  try {
    const r = await fetch('https://api.wloczlw.tech/api/articles')
    if (r.ok) articles.value = (await r.json()).articles || []
  } catch (e) {}
})
</script>

<template>
  <ul v-if="articles.length">
    <li v-for="a in articles" :key="a.slug">
      <a :href="'/article.html?slug=' + encodeURIComponent(a.slug)">{{ a.title }}</a>
      —— {{ (a.created_at || '').slice(0, 10) }}
    </li>
  </ul>
</template>
