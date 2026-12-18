const KEY = 'orbitscrap:v1'

export function loadStored() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export function saveStored(value) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* storage full or blocked: the app keeps working without persistence */
  }
}
