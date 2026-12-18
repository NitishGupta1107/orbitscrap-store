import { useEffect } from 'react'
import { useStore } from '../store/StoreContext.jsx'

export default function Toast() {
  const { state, dispatch } = useStore()
  const t = state.toast
  useEffect(() => {
    if (!t) return undefined
    const id = setTimeout(() => dispatch({ type: 'dismissToast', id: t.id }), t.undo ? 7000 : 2800)
    return () => clearTimeout(id)
  }, [t, dispatch])
  if (!t) return null
  return (
    <div className="toast" role="status">
      <span>{t.text}</span>
      {t.undo && <button type="button" onClick={() => dispatch({ type: 'undoRemove', undo: t.undo })}>Undo</button>}
    </div>
  )
}
