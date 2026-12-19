<template>
  <div class="card tile sensor" :class="{ off: !available }">
    <i class="tile-icon" :class="icon"></i>
    <div class="reading">
      {{ value }}<span class="unit">{{ unit }}</span>
      <span v-if="humidity !== ''" class="secondary">
        <i class="mdi mdi-water-percent"></i>{{ humidity }}
      </span>
    </div>
    <div class="tile-state">{{ name }}<span v-if="problem"> · {{ problem }}</span></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SensorCardConfig } from '../dashboard.config'
import type { HassEntity } from '../ha/client'
import { store } from '../ha/store'
import { useEntity } from '../useEntity'

const props = defineProps<{ card: SensorCardConfig }>()

const found = computed(() => store.states[props.card.entity])
const defaultIcon =
  props.card.entity.indexOf('humidity') !== -1 ? 'mdi:water-percent' : 'mdi:thermometer'
const { name, icon, available, problem } = useEntity(() => props.card, defaultIcon)

/** Numbers are rounded to one decimal place; other states are shown as they are. */
function format(entity: HassEntity | null | undefined): string {
  if (!entity || entity.state === 'unavailable' || entity.state === 'unknown') return '–'
  const number = Number(entity.state)
  return entity.state === '' || isNaN(number)
    ? entity.state
    : String(Math.round(number * 10) / 10)
}

const value = computed(() => format(found.value))
const unit = computed(() =>
  available.value && value.value !== '–'
    ? found.value!.attributes.unit_of_measurement || ''
    : '',
)

const humidity = computed(() => {
  const id = props.card.humidityEntity
  if (!id) return ''
  const text = format(store.states[id])
  return text === '–' ? text : text + '%'
})
</script>
