<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'

const API = 'https://api.wloczlw.tech'
const route = useRoute()

const isArticle = computed(() => (/^\/posts\/.+/.test(route.path) && route.path !== '/posts/') || route.path.startsWith('/article'))
const pagePath = computed(() => {
  if (route.path.startsWith('/article') && typeof location !== 'undefined') {
    const slug = new URLSearchParams(location.search).get('slug') || ''
    return '/article/' + slug
  }
  return route.path.replace(/\.html$/, '').replace(/\/$/, '') || '/'
})

const views = ref(null)
const likes = ref(null)
const liked = ref(false)
const comments = ref([])
const name = ref('')
const content = ref('')
const submitting = ref(false)
const message = ref('')
const loaded = ref(false)

function likeKey() { return 'liked:' + pagePath.value }

async function load() {
  if (!isArticle.value) return
  loaded.value = false
  message.value = ''
  liked.value = localStorage.getItem(likeKey()) === '1'
  try {
    const [statsRes, commentsRes] = await Promise.all([
      fetch(API + '/api/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pagePath.value })
      }),
      fetch(API + '/api/comments?path=' + encodeURIComponent(pagePath.value))
    ])
    if (statsRes.ok) {
      const s = await statsRes.json()
      views.value = s.views
      likes.value = s.likes
    }
    if (commentsRes.ok) {
      comments.value = (await commentsRes.json()).comments || []
    }
  } catch (e) {
    message.value = '评论服务暂时连不上，稍后再试。'
  } finally {
    loaded.value = true
  }
}

const liking = ref(false)
async function like() {
  if (liking.value) return
  liking.value = true
  const next = !liked.value
  const prevLikes = likes.value
  liked.value = next
  if (likes.value !== null) likes.value = Math.max(likes.value + (next ? 1 : -1), 0)
  try {
    const res = await fetch(API + '/api/like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pagePath.value, action: next ? 'like' : 'unlike' })
    })
    if (!res.ok) throw new Error('like failed')
    likes.value = (await res.json()).likes
    if (next) localStorage.setItem(likeKey(), '1')
    else localStorage.removeItem(likeKey())
  } catch (e) {
    liked.value = !next
    likes.value = prevLikes
    message.value = '操作失败，检查一下网络再试。'
  } finally {
    liking.value = false
  }
}

async function submit() {
  const n = name.value.trim()
  const c = content.value.trim()
  if (!n || !c) { message.value = '昵称和内容都要填。'; return }
  submitting.value = true
  message.value = ''
  try {
    const res = await fetch(API + '/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pagePath.value, name: n, content: c })
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      comments.value.push({ id: data.id, name: data.name, content: data.content, created_at: data.created_at })
      content.value = ''
      localStorage.setItem('comment-name', n)
    } else if (res.status === 429) {
      message.value = '发得太快了，歇一分钟再来。'
    } else {
      message.value = '发送失败，稍后再试。'
    }
  } catch (e) {
    message.value = '发送失败，检查一下网络。'
  } finally {
    submitting.value = false
  }
}

function fmtTime(iso) {
  const d = new Date(iso)
  if (isNaN(d)) return ''
  return d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  name.value = localStorage.getItem('comment-name') || ''
  load()
})
watch(() => route.path, load)
</script>

<template>
  <section v-if="isArticle" class="blog-backend">
    <div class="bb-stats">
      <span v-if="views !== null" class="bb-views">阅读 {{ views }}</span>
      <button class="bb-like" :class="{ liked }" :disabled="liking" :title="liked ? '再点一次取消' : '点赞'" @click="like">
        <span class="bb-heart">{{ liked ? '♥' : '♡' }}</span>
        {{ liked ? '已赞' : '点赞' }}<span v-if="likes !== null"> {{ likes }}</span>
      </button>
    </div>

    <h2 class="bb-title">评论<span v-if="loaded">（{{ comments.length }}）</span></h2>

    <div v-if="loaded && comments.length === 0" class="bb-empty">还没有评论，来坐沙发。</div>
    <ul class="bb-list">
      <li v-for="c in comments" :key="c.id" class="bb-item">
        <div class="bb-meta">
          <span class="bb-name">{{ c.name }}</span>
          <span class="bb-time">{{ fmtTime(c.created_at) }}</span>
        </div>
        <p class="bb-content">{{ c.content }}</p>
      </li>
    </ul>

    <form class="bb-form" @submit.prevent="submit">
      <input v-model="name" class="bb-input" maxlength="30" placeholder="昵称" autocomplete="nickname" />
      <textarea v-model="content" class="bb-textarea" maxlength="1000" rows="3" placeholder="写点什么…"></textarea>
      <div class="bb-form-row">
        <span v-if="message" class="bb-message">{{ message }}</span>
        <button type="submit" class="bb-submit" :disabled="submitting">
          {{ submitting ? '发送中…' : '发表评论' }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.blog-backend {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--vp-c-divider);
  max-width: 100%;
  box-sizing: border-box;
}
.bb-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.bb-views { color: var(--vp-c-text-2); font-size: 14px; }
.bb-like {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 18px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: transparent;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.bb-like:hover:not(:disabled) { background: var(--vp-c-brand-soft); }
.bb-like.liked {
  background: var(--vp-c-brand-1);
  color: #f7f1e3;
  cursor: pointer;
}
.bb-heart { font-size: 16px; line-height: 1; }
.bb-title {
  margin: 32px 0 16px;
  font-size: 20px;
  letter-spacing: 0.06em;
  border-top: none;
  padding-top: 0;
}
.bb-empty { color: var(--vp-c-text-3); font-size: 14px; padding: 8px 0 16px; }
.bb-list { list-style: none; margin: 0; padding: 0; }
.bb-item {
  padding: 14px 16px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  border-left: 3px solid var(--vp-c-brand-1);
  overflow-wrap: anywhere;
}
.bb-meta { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
.bb-name { font-weight: 600; color: var(--vp-c-text-1); font-size: 14px; }
.bb-time { color: var(--vp-c-text-3); font-size: 12px; }
.bb-content {
  margin: 6px 0 0;
  color: var(--vp-c-text-1);
  font-size: 15px;
  line-height: 1.8;
  white-space: pre-wrap;
}
.bb-form { margin-top: 20px; display: flex; flex-direction: column; gap: 12px; }
.bb-input, .bb-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-family: inherit;
}
.bb-input:focus, .bb-textarea:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
}
.bb-textarea { resize: vertical; line-height: 1.7; }
.bb-form-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}
.bb-message { color: var(--vp-c-brand-1); font-size: 13px; margin-right: auto; }
.bb-submit {
  min-height: 42px;
  padding: 8px 26px;
  border: none;
  border-radius: 999px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-size: 15px;
  cursor: pointer;
  transition: background 0.2s ease;
}
.bb-submit:hover:not(:disabled) { background: var(--vp-button-brand-hover-bg); }
.bb-submit:disabled { opacity: 0.6; cursor: default; }
</style>
