<template>
  <div class="light">
    <div class="card tile" :class="{ on: isOn, off: !available }" role="button" v-tap="toggle">
      <i class="tile-icon" :class="icon"></i>
      <div class="tile-name">{{ name }}</div>
      <div class="tile-state">{{ problem || stateText }}</div>
      <div v-if="brightness !== null" class="meter">
        <div class="meter-fill" :style="{ width: brightness + '%' }"></div>
      </div>
    </div>

    <!-- A sibling of the card, so tapping it can't also toggle the light. -->
    <div v-if="dimmable && enabled" class="corner" role="button" v-tap="openPanel">
      <i class="mdi mdi-brightness-6"></i>
    </div>

    <div v-if="open" class="overlay">
      <div class="backdrop" v-tap="closePanel"></div>
      <div class="dialog">
        <div class="dialog-title">{{ name }}</div>
        <div class="tile-state">{{ stateText }}</div>
        <Slider :value="brightness" @change="setBrightness" />
        <div class="levels">
          <div
            v-for="level in LEVELS"
            :key="level"
            class="level"
            :class="{ selected: level === nearest }"
            role="button"
            v-tap="() => setBrightness(level)"
          >
            {{ level }}%
          </div>
        </div>
        <div class="dialog-actions">
          <div class="level" role="button" v-tap="turnOff">Off</div>
          <div class="level" role="button" v-tap="closePanel">Done</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LightCardConfig } from '../dashboard.config'
import { callService } from '../ha/store'
import { useEntity } from '../useEntity'
import Slider from './Slider.vue'

const props = defineProps<{ card: LightCardConfig }>()
const { entity, name, icon, available, enabled, problem } = useEntity(
  () => props.card,
  'mdi:lightbulb',
)

const isOn = computed(() => available.value && entity.value!.state === 'on')

const brightness = computed(() => {
  const raw = isOn.value ? entity.value!.attributes.brightness : null
  return typeof raw === 'number' ? Math.max(1, Math.round((raw / 255) * 100)) : null
})

const stateText = computed(() => {
  if (!isOn.value) return 'Off'
  return brightness.value === null ? 'On' : 'On · ' + brightness.value + '%'
})

const LEVELS = [1, 10, 25, 50, 75, 100]

// Lights that can only switch report the single colour mode "onoff".
const dimmable = computed(() => {
  const modes: string[] = (entity.value && entity.value.attributes.supported_color_modes) || []
  return modes.some((mode) => mode !== 'onoff')
})

/** The preset closest to the current brightness, or null when off. */
const nearest = computed(() => {
  const current = brightness.value
  if (current === null) return null
  return LEVELS.reduce((best, level) =>
    Math.abs(level - current) < Math.abs(best - current) ? level : best,
  )
})

const open = ref(false)
const openPanel = () => (open.value = true)
const closePanel = () => (open.value = false)

function setBrightness(level: number) {
  if (!enabled.value) return
  callService(props.card.entity, 'light.turn_on', { brightness_pct: level })
}

function turnOff() {
  if (!enabled.value) return
  callService(props.card.entity, 'light.turn_off')
}

function toggle() {
  if (!enabled.value) return
  // homeassistant.toggle also covers switches wired to lamps.
  const isLight = props.card.entity.indexOf('light.') === 0
  callService(props.card.entity, isLight ? 'light.toggle' : 'homeassistant.toggle')
}
</script>
