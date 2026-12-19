import type { DirectiveOptions } from 'vue'

// Home-screen web apps on iOS 9 delay `click` by about 300ms, so act on
// touchend instead. `click` is still handled for mouse use in development.

interface TapElement extends HTMLElement {
  tapHandler?: () => void
}

const MOVE_LIMIT = 10

export const tap: DirectiveOptions = {
  bind(element, binding) {
    const el = element as TapElement
    el.tapHandler = binding.value
    let x = 0
    let y = 0
    let tracking = false

    const release = () => {
      tracking = false
      el.classList.remove('pressed')
    }

    el.addEventListener('touchstart', (event: TouchEvent) => {
      tracking = event.touches.length === 1
      if (!tracking) return
      x = event.touches[0].clientX
      y = event.touches[0].clientY
      el.classList.add('pressed')
    })
    el.addEventListener('touchmove', (event: TouchEvent) => {
      const touch = event.touches[0]
      if (Math.abs(touch.clientX - x) > MOVE_LIMIT || Math.abs(touch.clientY - y) > MOVE_LIMIT) {
        release()
      }
    })
    el.addEventListener('touchcancel', release)
    el.addEventListener('touchend', (event: TouchEvent) => {
      // Suppresses the synthetic click that would otherwise follow.
      event.preventDefault()
      if (!tracking) return
      release()
      if (el.tapHandler) el.tapHandler()
    })
    el.addEventListener('click', () => {
      if (el.tapHandler) el.tapHandler()
    })
  },
  update(element, binding) {
    ;(element as TapElement).tapHandler = binding.value
  },
}
