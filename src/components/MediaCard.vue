<template>
  <div class="card media" :class="{ off: !available }">
    <div class="card-head">
      <i class="head-icon" :class="icon"></i>
      <div class="head-text">
        <div class="tile-name track">{{ name }}</div>
        <div class="tile-state track">{{ problem || playingText }}</div>
      </div>
    </div>
    <div class="media-row">
      <div class="step" :class="{ disabled: !canPrevious }" role="button" v-tap="previous">
        <i class="mdi mdi-skip-previous"></i>
      </div>
      <div class="step" :class="{ disabled: !canPlay }" role="button" v-tap="playPause">
        <i class="mdi" :class="isPlaying ? 'mdi-pause' : 'mdi-play'"></i>
      </div>
      <div class="step" :class="{ disabled: !canNext }" role="button" v-tap="next">
        <i class="mdi mdi-skip-next"></i>
      </div>
    </div>
    <div class="media-row">
      <div class="step" :class="{ disabled: !canSetVolume }" role="button" v-tap="quieter">
        <i class="mdi mdi-volume-minus"></i>
      </div>
      <div class="volume">{{ volumeText }}</div>
      <div class="step" :class="{ disabled: !canSetVolume }" role="button" v-tap="louder">
        <i class="mdi mdi-volume-plus"></i>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { MediaCardConfig } from '../dashboard.config'
import { callService } from '../ha/store'
import { useEntity } from '../useEntity'

// Bits of the media player's `supported_features` attribute.
const PAUSE = 1
const VOLUME_SET = 4
const PREVIOUS = 16
const NEXT = 32
const PLAY = 16384

const VOLUME_STEP = 0.05

const props = defineProps<{ card: MediaCardConfig }>()
const { entity, name, icon, available, enabled, problem } = useEntity(
  () => props.card,
  'mdi:speaker',
)

const attributes = computed(() => (entity.value ? entity.value.attributes : {}))
const state = computed(() => (entity.value ? entity.value.state : ''))
const isPlaying = computed(() => state.value === 'playing')
const isActive = computed(
  () => isPlaying.value || state.value === 'paused' || state.value === 'buffering',
)

function supports(feature: number): boolean {
  return ((attributes.value.supported_features || 0) & feature) !== 0
}

const canPlay = computed(() => enabled.value && isActive.value && supports(PAUSE | PLAY))
const canPrevious = computed(() => enabled.value && isActive.value && supports(PREVIOUS))
const canNext = computed(() => enabled.value && isActive.value && supports(NEXT))

const playingText = computed(() => {
  if (!isActive.value) return 'Nothing playing'
  const a = attributes.value
  const parts = [a.media_title, a.media_artist].filter((part) => !!part)
  return parts.join(' · ') || a.app_name || (isPlaying.value ? 'Playing' : 'Paused')
})

// The level we last asked for, so quick taps add up before HA reports back.
const pending = ref<number | null>(null)
let timer = 0

const volume = computed<number | null>(() => {
  if (pending.value !== null) return pending.value
  const level = attributes.value.volume_level
  return typeof level === 'number' ? level : null
})
// Speakers that are off don't report a volume.
const canSetVolume = computed(
  () => enabled.value && supports(VOLUME_SET) && volume.value !== null,
)
const volumeText = computed(() =>
  available.value && volume.value !== null ? Math.round(volume.value * 100) + '%' : '–',
)

function clearPending() {
  window.clearTimeout(timer)
  pending.value = null
}

function changeVolume(direction: 1 | -1) {
  if (!canSetVolume.value) return
  const wanted = volume.value! + direction * VOLUME_STEP
  const level = Math.round(Math.min(1, Math.max(0, wanted)) * 100) / 100
  window.clearTimeout(timer)
  pending.value = level
  timer = window.setTimeout(clearPending, 3000)
  callService(props.card.entity, 'media_player.volume_set', { volume_level: level }, (ok) => {
    if (!ok) clearPending()
  })
}

const louder = () => changeVolume(1)
const quieter = () => changeVolume(-1)

function send(allowed: boolean, service: string) {
  if (allowed) callService(props.card.entity, service)
}

const playPause = () => send(canPlay.value, 'media_player.media_play_pause')
const previous = () => send(canPrevious.value, 'media_player.media_previous_track')
const next = () => send(canNext.value, 'media_player.media_next_track')

watch(
  () => attributes.value.volume_level,
  (level) => {
    if (level === pending.value) clearPending()
  },
)

onBeforeUnmount(clearPending)
</script>
