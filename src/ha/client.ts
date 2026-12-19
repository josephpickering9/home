// Minimal Home Assistant WebSocket client. Protocol:
// https://developers.home-assistant.io/docs/api/websocket

export interface HassEntity {
  entity_id: string
  state: string
  attributes: { [key: string]: any }
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'auth_invalid'

export interface ClientHandlers {
  onStatus(status: ConnectionStatus): void
  onSnapshot(entities: HassEntity[]): void
  onStateChanged(entityId: string, entity: HassEntity | null): void
}

type Done = (error: string | null, result?: any) => void

const CONNECT_TIMEOUT = 15000
const REQUEST_TIMEOUT = 10000
const PING_INTERVAL = 30000
const MAX_BACKOFF = 30000

export class HaClient {
  private socket: WebSocket | null = null
  private status: ConnectionStatus = 'disconnected'
  private nextId = 1
  private attempts = 0
  private pending: { [id: number]: { done: Done; timer: number } } = {}
  private eventSubscription = 0
  private reconnectTimer = 0
  private connectTimer = 0
  private pingTimer = 0

  constructor(
    private url: string,
    private token: string,
    private handlers: ClientHandlers,
  ) {}

  connect(): void {
    window.clearTimeout(this.reconnectTimer)
    this.teardown()
    this.setStatus('connecting')

    let socket: WebSocket
    try {
      socket = new WebSocket(this.url)
    } catch (e) {
      this.drop()
      return
    }
    this.socket = socket
    socket.onmessage = (event) => this.receive(event.data)
    socket.onclose = () => this.drop()
    this.connectTimer = window.setTimeout(() => this.drop(), CONNECT_TIMEOUT)
  }

  /** Call when the page wakes or the network returns. */
  wake(): void {
    if (this.status === 'disconnected') {
      this.attempts = 0
      this.connect()
    } else if (this.status === 'connected') {
      this.ping()
    }
  }

  callService(domain: string, service: string, data: object, done: Done): void {
    if (this.status !== 'connected') {
      done('Not connected')
      return
    }
    this.request({ type: 'call_service', domain, service, service_data: data }, done)
  }

  private receive(raw: string): void {
    let message: any
    try {
      message = JSON.parse(raw)
    } catch (e) {
      return
    }

    switch (message.type) {
      case 'auth_required':
        this.send({ type: 'auth', access_token: this.token })
        break
      case 'auth_ok':
        this.load()
        break
      case 'auth_invalid':
        // Don't retry: repeated bad logins can get the iPad's IP banned by HA.
        this.teardown()
        this.setStatus('auth_invalid')
        break
      case 'event':
        if (message.id === this.eventSubscription) {
          const data = message.event.data
          this.handlers.onStateChanged(data.entity_id, data.new_state)
        }
        break
      case 'result':
      case 'pong':
        this.settle(message)
        break
    }
  }

  private load(): void {
    // If the connection is replaced, teardown() fails these requests after
    // clearing this.socket, so their callbacks must ignore stale replies.
    const socket = this.socket
    const failed = (error: string | null) => {
      if (error && socket === this.socket) this.drop()
      return error !== null
    }

    // Subscribe before asking for the snapshot so no change can fall between
    // the two. Replies arrive in order, so the snapshot supersedes earlier events.
    this.eventSubscription = this.request(
      { type: 'subscribe_events', event_type: 'state_changed' },
      failed,
    )
    this.request({ type: 'get_states' }, (error, result) => {
      if (failed(error)) return
      window.clearTimeout(this.connectTimer)
      this.attempts = 0
      this.setStatus('connected')
      this.handlers.onSnapshot(result)
      this.pingTimer = window.setInterval(() => this.ping(), PING_INTERVAL)
    })
  }

  private ping(): void {
    // A silently dead connection (Wi-Fi drop, HA power cut) never fires onclose.
    const socket = this.socket
    this.request({ type: 'ping' }, (error) => {
      if (error && socket === this.socket) this.drop()
    })
  }

  private request(message: object, done: Done): number {
    const id = this.nextId++
    const timer = window.setTimeout(() => {
      delete this.pending[id]
      done('Timed out')
    }, REQUEST_TIMEOUT)
    this.pending[id] = { done, timer }
    this.send(Object.assign({ id }, message))
    return id
  }

  private settle(message: any): void {
    const request = this.pending[message.id]
    if (!request) return
    delete this.pending[message.id]
    window.clearTimeout(request.timer)
    if (message.type === 'pong' || message.success) {
      request.done(null, message.result)
    } else {
      request.done((message.error && message.error.message) || 'Request failed')
    }
  }

  private send(message: object): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
    }
  }

  private teardown(): void {
    window.clearTimeout(this.connectTimer)
    window.clearInterval(this.pingTimer)

    const socket = this.socket
    this.socket = null
    if (socket) {
      socket.onmessage = null
      socket.onclose = null
      socket.close()
    }

    const pending = this.pending
    this.pending = {}
    Object.keys(pending).forEach((key) => {
      const request = pending[Number(key)]
      window.clearTimeout(request.timer)
      request.done('Connection lost')
    })
  }

  private drop(): void {
    this.status = 'disconnected' // before teardown, so callbacks see it
    this.teardown()
    this.handlers.onStatus('disconnected')
    window.clearTimeout(this.reconnectTimer)
    const delay = Math.min(1000 * Math.pow(2, this.attempts++), MAX_BACKOFF)
    this.reconnectTimer = window.setTimeout(() => this.connect(), delay)
  }

  private setStatus(status: ConnectionStatus): void {
    this.status = status
    this.handlers.onStatus(status)
  }
}
