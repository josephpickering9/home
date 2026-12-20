<template>
  <div class="header">
    <div>
      <div class="clock">{{ time }}</div>
      <div class="date">{{ date }}</div>
    </div>
    <WeatherSummary />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import WeatherSummary from './WeatherSummary.vue'

// iOS 9 has no Intl API, so dates are formatted by hand.
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const time = ref('')
const date = ref('')

function pad(value: number): string {
  return (value < 10 ? '0' : '') + value
}

function tick() {
  const now = new Date()
  time.value = pad(now.getHours()) + ':' + pad(now.getMinutes())
  date.value = DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + MONTHS[now.getMonth()]
}

tick()
// Vue only repaints when the text changes, so this costs one repaint a minute.
const timer = window.setInterval(tick, 1000)
onBeforeUnmount(() => window.clearInterval(timer))
</script>
