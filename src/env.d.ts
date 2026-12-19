/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HA_URL?: string
  readonly VITE_HA_TOKEN?: string
}

declare const __BUILD_ID__: string

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
