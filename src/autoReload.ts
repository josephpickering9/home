// A home-screen web app has no reload button and HA lets browsers cache
// /local/ for weeks, so look for a new build and reload onto a fresh URL.

const INTERVAL = 5 * 60 * 1000

function check(): void {
  const xhr = new XMLHttpRequest()
  xhr.open('GET', 'version.json?t=' + Date.now())
  xhr.onload = () => {
    if (xhr.status !== 200) return
    let id: string
    try {
      id = JSON.parse(xhr.responseText).id
    } catch (e) {
      return
    }
    // The URL test stops a reload loop if a stale page comes back anyway.
    if (id && id !== __BUILD_ID__ && location.search !== '?v=' + id) {
      location.replace(location.pathname + '?v=' + id)
    }
  }
  xhr.send()
}

export function watchForNewBuild(): void {
  if (!import.meta.env.PROD) return
  check()
  window.setInterval(check, INTERVAL)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check()
  })
}
