<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const playing = ref(false)
let audio = null
function ensure() {
  if (!audio) {
    audio = new Audio('https://api.wloczlw.tech/media/bgm-ambient-v2.mp3')
    audio.loop = true
    audio.volume = 0.7
    audio.preload = 'none'
  }
  return audio
}
async function play() {
  try { await ensure().play(); playing.value = true } catch { playing.value = false }
}
function pause(manual) {
  if (audio) audio.pause()
  playing.value = false
  if (manual) localStorage.setItem('bgm-pref', 'off')
}
function toggle() {
  if (playing.value) pause(true)
  else { localStorage.setItem('bgm-pref', 'on'); play() }
}
function firstTouch(e) {
  if (e.target.closest && e.target.closest('.bgm-btn')) return
  if (localStorage.getItem('bgm-pref') === 'off') return
  if (!playing.value) play()
}
onMounted(() => {
  document.addEventListener('pointerdown', firstTouch, { once: true })
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', firstTouch))
</script>
<template>
  <button class="bgm-btn" :class="{ playing }" @click="toggle" :aria-label="playing ? '暂停背景音乐' : '播放背景音乐'" :title="playing ? '暂停背景音乐' : '播放背景音乐'">
    <span class="disc">♪</span>
  </button>
</template>
<style scoped>
.bgm-btn{position:fixed;right:18px;bottom:22px;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-elv);color:var(--vp-c-brand-1);font-size:20px;cursor:pointer;box-shadow:0 2px 10px rgba(60,40,28,.18);display:flex;align-items:center;justify-content:center}
.bgm-btn .disc{display:inline-block}
.bgm-btn.playing .disc{animation:spin 3s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.bgm-btn.playing .disc{animation:none}}
</style>
