<template>
  <div class="app">
    <ClockHeader />

    <div v-if="banner" class="banner" :class="{ error: store.status !== 'connecting' }">
      <i class="mdi" :class="store.status === 'connecting' ? 'mdi-lan-pending' : 'mdi-lan-disconnect'"></i>
      {{ banner }}
    </div>

    <div class="sections" :class="{ stale: store.status !== 'connected' }">
      <div v-for="section in sections" :key="section.title" class="section">
        <h2>{{ section.title }}</h2>
        <div class="cards">
          <div v-for="(card, index) in section.cards" :key="index + card.entity" class="cell">
            <component :is="components[card.type]" :card="card" />
          </div>
        </div>
      </div>
    </div>

    <div v-if="store.toast" class="toast">{{ store.toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import ButtonCard from './components/ButtonCard.vue'
import ClimateCard from './components/ClimateCard.vue'
import ClockHeader from './components/ClockHeader.vue'
import LightCard from './components/LightCard.vue'
import MediaCard from './components/MediaCard.vue'
import SensorCard from './components/SensorCard.vue'
import { sections, type CardConfig } from './dashboard.config'
import { store } from './ha/store'

// Each card component takes the config variant matching its key.
const components: Record<CardConfig['type'], Component> = {
  light: LightCard,
  climate: ClimateCard,
  sensor: SensorCard,
  button: ButtonCard,
  media: MediaCard,
}

const banner = computed(() => {
  if (store.configError) return store.configError
  switch (store.status) {
    case 'connecting':
      return 'Connecting to Home Assistant…'
    case 'disconnected':
      return 'Disconnected from Home Assistant. Retrying…'
    case 'auth_invalid':
      return 'Home Assistant rejected the access token. Set a new one and rebuild.'
    default:
      return ''
  }
})
</script>
