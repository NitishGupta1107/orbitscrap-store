import { useEffect, useState } from 'react'

// The "page" is whatever comes after # in the address bar, e.g. #/bag -> "/bag".
// Using the hash means no server setup is needed, so it also works on GitHub Pages.
const currentPath = () => window.location.hash.replace(/^#/, '') || '/'

// Returns the current path and re-renders the app whenever the hash changes.
export function useRoute() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const onChange = () => setPath(currentPath())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

// Go to another page.
export const navigate = (path) => {
  window.location.hash = path
}
