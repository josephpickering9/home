<template>
  <div v-if="weather" class="weather" :class="{ stale: store.status !== 'connected' }">
    <div class="weather-now">
      <i class="mdi" :class="icon"></i>
      <span>{{ temperature }}</span>
    </div>
    <div class="weather-text">{{ condition }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { weatherEntity } from '../dashboard.config'
import { store } from '../ha/store'

// Home Assistant's weather conditions: [label, Material Design icon].
const CONDITIONS: { [state: string]: [string, string] } = {
  'clear-night': ['Clear', 'weather-night'],
  cloudy: ['Cloudy', 'weather-cloudy'],
  exceptional: ['Exceptional', 'alert-circle-outline'],
  fog: ['Fog', 'weather-fog'],
  hail: ['Hail', 'weather-hail'],
  lightning: ['Lightning', 'weather-lightning'],
  'lightning-rainy': ['Thunderstorms', 'weather-lightning-rainy'],
  partlycloudy: ['Partly cloudy', 'weather-partly-cloudy'],
  pouring: ['Heavy rain', 'weather-pouring'],
  rainy: ['Rain', 'weather-rainy'],
  snowy: ['Snow', 'weather-snowy'],
  'snowy-rainy': ['Sleet', 'weather-snowy-rainy'],
  sunny: ['Sunny', 'weather-sunny'],
  windy: ['Windy', 'weather-windy'],
  'windy-variant': ['Windy', 'weather-windy-variant'],
}

/** Null when there is nothing worth showing, which hides the whole block. */
const weather = computed(() => {
  const found = weatherEntity ? store.states[weatherEntity] : null
  return found && CONDITIONS[found.state] ? found : null
})

const condition = computed(() => (weather.value ? CONDITIONS[weather.value.state][0] : ''))
const icon = computed(() =>
  weather.value ? 'mdi-' + CONDITIONS[weather.value.state][1] : '',
)
const temperature = computed(() => {
  const value = weather.value && weather.value.attributes.temperature
  return typeof value === 'number' ? Math.round(value) + '°' : ''
})
</script>
