<template>
  <div
    ref="track"
    class="slider"
    @touchstart.prevent="onTouch"
    @touchmove.prevent="onTouch"
    @touchend.prevent="release"
    @touchcancel="cancel"
    @mousedown.prevent="onMouseDown"
  >
    <div class="slider-fill" :style="{ width: (shown || 0) + '%' }"></div>
    <div class="slider-label">{{ shown === null ? 'Off' : shown + '%' }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

// A 1–100 slider that responds to a touch anywhere along it. iOS 9's range
// input only moves if you catch its thumb.

// How long to show the chosen value if the device never reports it back.
const HOLD = 5000

const props = defineProps<{ value: number | null }>()
const emit = defineEmits<{ (event: 'change', value: number): void }>()

const track = ref<HTMLElement | null>(null)
const dragged = ref<number | null>(null)
const sent = ref<number | null>(null)
let timer = 0

const shown = computed(() => {
  if (dragged.value !== null) return dragged.value
  return sent.value !== null ? sent.value : props.value
})

function drag(clientX: number) {
  const box = track.value!.getBoundingClientRect()
  const percent = Math.round(((clientX - box.left) / box.width) * 100)
  dragged.value = Math.min(100, Math.max(1, percent))
}

function onTouch(event: TouchEvent) {
  drag(event.touches[0].clientX)
}

/** Sends one command when the finger lifts, not a stream of them over Zigbee. */
function release() {
  if (dragged.value === null) return
  sent.value = dragged.value
  dragged.value = null
  window.clearTimeout(timer)
  timer = window.setTimeout(() => (sent.value = null), HOLD)
  emit('change', sent.value)
}

function cancel() {
  dragged.value = null
}

// Mouse support, for development on a computer.
const onMouseMove = (event: MouseEvent) => drag(event.clientX)

function stopMouse() {
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
}

function onMouseUp() {
  stopMouse()
  release()
}

function onMouseDown(event: MouseEvent) {
  drag(event.clientX)
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

// Once HA reports a new level, that is the truth.
watch(
  () => props.value,
  () => (sent.value = null),
)

onBeforeUnmount(() => {
  stopMouse()
  window.clearTimeout(timer)
})
</script>
