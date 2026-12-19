import { computed } from 'vue'
import type { BaseCard } from './dashboard.config'
import { store } from './ha/store'

/** Reactive state shared by every card type. */
export function useEntity(card: () => BaseCard, defaultIcon: string) {
  const entity = computed(() => store.states[card().entity])

  const name = computed(() => {
    const found = entity.value
    return card().name || (found && found.attributes.friendly_name) || card().entity
  })

  const icon = computed(() => {
    const found = entity.value
    return iconClass(card().icon || (found && found.attributes.icon) || defaultIcon)
  })

  const available = computed(() => {
    const found = entity.value
    return !!found && found.state !== 'unavailable'
  })

  /** Whether taps should do anything. */
  const enabled = computed(() => available.value && store.status === 'connected')

  /** Explains why there is no reading, or '' when there is one. */
  const problem = computed(() => {
    if (available.value) return ''
    if (!store.loaded) return 'Waiting…'
    return entity.value ? 'Unavailable' : 'Not found'
  })

  return { entity, name, icon, available, enabled, problem }
}

export function iconClass(icon: string): string {
  return 'mdi mdi-' + icon.replace(/^mdi:/, '')
}
