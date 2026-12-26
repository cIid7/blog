<script setup>
import { ref, onMounted } from 'vue'

const title = ref('加载中…')
const date = ref('')
const html = ref('')

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function inline(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\((https?:[^)\s]+)\)/g, (m, alt, url) => {
      const ext = (url.split('?')[0].split('.').pop() || '').toLowerCase()
      if (['mp4', 'webm', 'mov'].includes(ext))
        return `<video src="${url}" controls preload="metadata" style="max-width:100%;border-radius:8px"></video>`
      if (['mp3', 'm4a', 'ogg', 'wav'].includes(ext))
        return `<audio src="${url}" controls preload="metadata" style="width:100%"></audio>`
      return `<img src="${url}" alt="${alt}" loading="lazy" style="max-width:100%;border-radius:8px">`
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
}
function renderMd(md) {
  const lines = md.split('\n')
  let out = '', inList = false, inCode = false, code = ''
  const closeList = () => { if (inList) { out += '</ul>'; inList = false } }
  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCode) { out += '<pre><code>' + esc(code) + '</code></pre>'; code = ''; inCode = false }
      else { closeList(); inCode = true }
      continue
    }
    if (inCode) { code += line + '\n'; continue }
    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) { closeList(); const n = h[1].length; out += `<h${n}>${inline(h[2])}</h${n}>`; continue }
    if (/^[-*]\s+/.test(line)) {
      if (!inList) { out += '<ul>'; inList = true }
      out += '<li>' + inline(line.replace(/^[-*]\s+/, '')) + '</li>'; continue
    }
    closeList()
    if (/^>\s?/.test(line)) { out += '<blockquote>' + inline(line.replace(/^>\s?/, '')) + '</blockquote>'; continue }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) { out += '<hr>'; continue }
    if (line.trim()) out += '<p>' + inline(line) + '</p>'
  }
  closeList()
  if (inCode) out += '<pre><code>' + esc(code) + '</code></pre>'
  return out
}

onMounted(async () => {
  const slug = new URLSearchParams(location.search).get('slug') || ''
  try {
    const r = await fetch('https://api.wloczlw.tech/api/articles/' + encodeURIComponent(slug))
    if (!r.ok) { title.value = '文章不存在'; return }
    const a = await r.json()
    title.value = a.title
    date.value = (a.created_at || '').slice(0, 10)
    html.value = renderMd(a.content || '')
    document.title = a.title + ' | longwei 的博客'
  } catch (e) {
    title.value = '加载失败，稍后再试'
  }
})
</script>

<template>
  <h1>{{ title }}</h1>
  <p v-if="date" style="color: var(--vp-c-text-3); font-size: 14px">{{ date }}</p>
  <div v-html="html" />
</template>
