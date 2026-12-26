import { useLayoutEffect, useRef } from 'react'

// Quand une liste change d'ordre, chaque ligne glisse vers sa nouvelle place.
// Chaque enfant de la liste doit avoir un attribut data-key.
export default function useSlide() {
  const listRef = useRef(null)
  const positions = useRef(new Map())

  useLayoutEffect(() => {
    if (!listRef.current) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = new Map()

    for (const row of listRef.current.children) {
      const top = row.offsetTop
      const left = row.offsetLeft
      const old = positions.current.get(row.dataset.key)
      if (old && !reduceMotion && (old.top !== top || old.left !== left)) {
        row.animate(
          [{ transform: `translate(${old.left - left}px, ${old.top - top}px)` }, { transform: 'none' }],
          { duration: 600, easing: 'cubic-bezier(.3, 1, .4, 1)' },
        )
      }
      next.set(row.dataset.key, { top, left })
    }
    positions.current = next
  })

  return listRef
}
