<template>
  <div class="card climate" :class="{ heating: isHeating, off: !available }">
    <div class="card-head">
      <i class="head-icon" :class="icon"></i>
      <div class="head-text">
        <div class="tile-name">{{ name }}</div>
        <div class="tile-state">{{ problem || actionText }}</div>
      </div>
    </div>
    <div class="current">{{ currentText }}</div>
    <div class="stepper">
      <div class="step" :class="{ disabled: !canSet }" role="button" v-tap="decrease">
        <i class="mdi mdi-minus"></i>
      </div>
      <div class="target" :class="{ unsent: pending !== null }">{{ targetText }}</div>
      <div class="step" :class="{ disabled: !canSet }" role="button" v-tap="increase">
        <i class="mdi mdi-plus"></i>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { ClimateCardConfig } from '../dashboard.config'
import { callService } from '../ha/store'
import { useEntity } from '../useEntity'

// Taps are batched so that holding a radiator valve's setting to +2° sends one
// command over Zigbee, not four.
const SEND_DELAY = 800
// How long to keep showing our value if the thermostat never confirms it.
const CONFIRM_TIMEOUT = 15000

const props = defineProps<{ card: ClimateCardConfig }>()
const { entity, name, icon, available, enabled, problem } = useEntity(
  () => props.card,
  'mdi:radiator',
)

const attributes = computed(() => (entity.value ? entity.value.attributes : {}))
const pending = ref<number | null>(null)
let sendTimer = 0
let confirmTimer = 0

const target = computed<number | null>(() =>
  typeof attributes.value.temperature === 'number' ? attributes.value.temperature : null,
)
// No single target while off, or in a heat/cool range mode.
const canSet = computed(() => enabled.value && target.value !== null)

const isHeating = computed(() => available.value && attributes.value.hvac_action === 'heating')

const actionText = computed(() => {
  const text: string = attributes.value.hvac_action || entity.value!.state
  return text.charAt(0).toUpperCase() + text.slice(1).replace(/_/g, ' ')
})

function degrees(value: unknown): string {
  return typeof value === 'number' ? value.toFixed(1) + '°' : '–'
}

const currentText = computed(() =>
  degrees(available.value ? attributes.value.current_temperature : null),
)
const targetText = computed(() =>
  degrees(pending.value !== null ? pending.value : target.value),
)

function clearPending() {
  window.clearTimeout(sendTimer)
  window.clearTimeout(confirmTimer)
  sendTimer = 0
  pending.value = null
}

function send() {
  sendTimer = 0
  callService(
    props.card.entity,
    'climate.set_temperature',
    { temperature: pending.value },
    (ok) => {
      if (!ok) clearPending()
    },
  )
  confirmTimer = window.setTimeout(clearPending, CONFIRM_TIMEOUT)
}

function change(direction: 1 | -1) {
  if (!canSet.value) return
  const a = attributes.value
  const step = props.card.step || a.target_temp_step || 0.5
  const from = pending.value !== null ? pending.value : target.value!
  const min = typeof a.min_temp === 'number' ? a.min_temp : 5
  const max = typeof a.max_temp === 'number' ? a.max_temp : 35
  const next = Math.min(max, Math.max(min, from + direction * step))
  pending.value = Math.round(next * 100) / 100

  window.clearTimeout(sendTimer)
  window.clearTimeout(confirmTimer)
  sendTimer = window.setTimeout(send, SEND_DELAY)
}

const increase = () => change(1)
const decrease = () => change(-1)

watch(target, (value) => {
  if (!sendTimer && value === pending.value) clearPending()
})

onBeforeUnmount(clearPending)
</script>
