import Vue from 'vue'
import { sections, weatherEntity } from '../dashboard.config'
import { HaClient, type ConnectionStatus, type HassEntity } from './client'

interface Store {
  status: ConnectionStatus
  /** True once the first snapshot has arrived. */
  loaded: boolean
  configError: string
  toast: string
  states: { [entityId: string]: HassEntity | null }
}

// Only entities named in the config are kept: HA may have hundreds, and every
// stored one costs memory and reactivity overhead on the iPad.
const watched: { [entityId: string]: true } = {}
const states: Store['states'] = {}
function watch(id: string): void {
  watched[id] = true
  states[id] = null
}

if (weatherEntity) watch(weatherEntity)

sections.forEach((section) =>
  section.cards.forEach((card) => {
    const ids = [card.entity]
    if (card.type === 'sensor' && card.humidityEntity) ids.push(card.humidityEntity)
    ids.forEach(watch)
  }),
)

export const store = Vue.observable<Store>({
  status: 'connecting',
  loaded: false,
  configError: '',
  toast: '',
  states,
})

function websocketUrl(base: string): string {
  return base.replace(/\/+$/, '').replace(/^http/, 'ws') + '/api/websocket'
}

let client: HaClient | null = null

export function start(): void {
  const token = import.meta.env.VITE_HA_TOKEN
  if (!token) {
    store.status = 'disconnected'
    store.configError = 'VITE_HA_TOKEN was empty when this page was built. See the README.'
    return
  }
  const base = import.meta.env.VITE_HA_URL || location.protocol + '//' + location.host

  client = new HaClient(websocketUrl(base), token, {
    onStatus(status) {
      store.status = status
    },
    onSnapshot(entities) {
      const found: Store['states'] = {}
      entities.forEach((entity) => {
        if (watched[entity.entity_id]) found[entity.entity_id] = entity
      })
      Object.keys(watched).forEach((id) => {
        store.states[id] = found[id] || null
      })
      store.loaded = true
    },
    onStateChanged(entityId, entity) {
      if (watched[entityId]) store.states[entityId] = entity
    },
  })
  client.connect()

  const wake = () => {
    if (!document.hidden && client) client.wake()
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', wake)
}

let toastTimer = 0

export function showToast(message: string): void {
  store.toast = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (store.toast = ''), 4000)
}

export function callService(
  entityId: string,
  service: string,
  data: object = {},
  done?: (ok: boolean) => void,
): void {
  const [domain, name] = service.split('.')
  const finish = (error: string | null) => {
    if (error) showToast(error)
    if (done) done(!error)
  }
  if (!client) {
    finish('Not connected')
    return
  }
  client.callService(domain, name, Object.assign({ entity_id: entityId }, data), finish)
}
