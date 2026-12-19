<template>
  <div class="card tile action" :class="{ done: ran, off: !available }" role="button" v-tap="run">
    <i class="tile-icon" :class="ran ? 'mdi mdi-check' : icon"></i>
    <div class="tile-name">{{ name }}</div>
    <div class="tile-state">{{ problem || (ran ? 'Done' : 'Tap to run') }}</div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { ButtonCardConfig } from '../dashboard.config'
import { callService } from '../ha/store'
import { useEntity } from '../useEntity'

const SERVICES: { [domain: string]: string } = {
  scene: 'scene.turn_on',
  script: 'script.turn_on',
  button: 'button.press',
  input_button: 'input_button.press',
  automation: 'automation.trigger',
}

const props = defineProps<{ card: ButtonCardConfig }>()
const domain = props.card.entity.split('.')[0]
const { name, icon, available, enabled, problem } = useEntity(
  () => props.card,
  domain === 'scene' ? 'mdi:palette' : 'mdi:play',
)

const ran = ref(false)
let timer = 0

function run() {
  if (!enabled.value) return
  callService(props.card.entity, SERVICES[domain] || 'homeassistant.turn_on', {}, (ok) => {
    if (!ok) return
    ran.value = true
    window.clearTimeout(timer)
    timer = window.setTimeout(() => (ran.value = false), 1500)
  })
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>
