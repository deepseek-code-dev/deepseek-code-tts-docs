<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'

const audio = ref(null)
const playing = ref(false)
const elapsed = ref(0)
const failed = ref(false)
// Peak amplitudes in 76 equal intervals of the bundled example, scaled to 64 px.
const peaks = [
  4,4,4,29,16,13,26,38,32,34,34,20,54,30,35,33,32,26,22,30,27,33,17,22,21,32,
  56,39,25,24,28,16,4,4,4,4,4,4,4,4,35,38,51,56,44,41,31,22,27,20,24,19,55,64,
  64,21,19,32,31,13,18,24,27,28,42,47,26,32,26,25,13,11,4,4,4,4,
]

async function toggle() {
  if (!audio.value.paused) return audio.value.pause()
  try {
    await audio.value.play()
  } catch {
    failed.value = true
  }
}
</script>

<template>
  <figure class="sample">
    <figcaption><strong>Serena</strong> 中英混读 <span>WAV · 24 kHz</span></figcaption>
    <p>今天我们来学习 Rust。<br><span lang="en">Hello, and welcome to the lesson!</span></p>
    <audio ref="audio" :src="withBase('/serena.wav')" preload="none"
      @play="playing = true" @pause="playing = false" @ended="elapsed = 0"
      @timeupdate="elapsed = audio.currentTime" @error="failed = true" />
    <div class="player">
      <button type="button" :aria-label="playing ? '暂停样音' : '播放样音'" @click="toggle">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
          <path :d="playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M7 4v16l13-8z'" />
        </svg>
      </button>
      <svg viewBox="0 0 380 66" class="wave" aria-hidden="true">
        <rect v-for="(height, i) in peaks" :key="i" :x="i * 5" :y="33 - height / 2"
          width="3.3" :height="height" rx="1.65" :opacity="!elapsed || i / peaks.length < elapsed / 5.28 ? 1 : 0.25" />
      </svg>
      <span>{{ elapsed ? elapsed.toFixed(1) : '5.28' }} s</span>
    </div>
    <a v-if="failed" :href="withBase('/serena.wav')" download>无法播放？下载 WAV 样音</a>
  </figure>
</template>

<style scoped>
.sample {
  position: relative;
  width: 100%;
  padding: clamp(20px, 3vw, 32px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  background: var(--vp-c-bg);
  box-shadow: 0 18px 58px #325dc11a, 0 2px 8px #18316a09;
  text-align: left;
}
figcaption, .player { display: flex; align-items: center; gap: 12px; color: var(--vp-c-text-2); font-size: 13px; }
strong { color: var(--vp-c-brand-1); font-size: 17px; }
figcaption span { margin-left: auto; }
p { margin: 22px 0; font-size: clamp(16px, 1.45vw, 19px); line-height: 1.65; font-weight: 500; }
.player { padding-top: 20px; border-top: 1px solid var(--vp-c-divider); font-variant-numeric: tabular-nums; }
.wave { min-width: 0; flex: 1; fill: var(--vp-c-brand-1); }
button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: white; background: var(--vp-c-brand-3); }
button:hover { background: var(--vp-c-brand-2); }
button:focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
a { display: block; margin-top: 12px; color: var(--vp-c-brand-1); }
</style>
