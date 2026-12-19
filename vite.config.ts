import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue2'
import legacy from '@vitejs/plugin-legacy'

const buildId = String(Date.now())

/** Emits version.json so a running panel can notice a new deploy and reload. */
function versionFile(): Plugin {
  return {
    name: 'version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ id: buildId }),
      })
    },
  }
}

export default defineConfig({
  base: '/local/dashboard/',
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
  },
  plugins: [
    vue(),
    legacy({
      // The device is iOS 9, but Safari 9 has some ES2015 syntax natively, so
      // targeting it leaves that in the output. Targeting iOS 7 forces real ES5.
      targets: ['ios >= 7'],
      // The iPad is the only target, so ship no ES module build at all.
      renderModernChunks: false,
    }),
    versionFile(),
  ],
  build: {
    cssTarget: ['safari9', 'ios9'],
  },
})
