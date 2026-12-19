<template>
  <div
    class="card tile"
    :class="{ on: isOn, off: !available }"
    role="button"
    v-tap="toggle"
  >
    <i class="tile-icon" :class="icon"></i>
    <div class="tile-name">{{ name }}</div>
    <div class="tile-state">{{ problem || stateText }}</div>
    <div v-if="brightness !== null" class="meter">
      <div class="meter-fill" :style="{ width: brightness + '%' }"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { LightCardConfig } from '../dashboard.config'
import { callService } from '../ha/store'
import { useEntity } from '../useEntity'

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

function toggle() {
  if (!enabled.value) return
  // homeassistant.toggle also covers switches wired to lamps.
  const isLight = props.card.entity.indexOf('light.') === 0
  callService(props.card.entity, isLight ? 'light.toggle' : 'homeassistant.toggle')
}
</script>
