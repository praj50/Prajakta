import { useEffect, useRef, useState } from 'react'

export function useInView(margin = '200px') {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false) // has ever been near the viewport (lazy-load)
  const [active, setActive] = useState(false) // currently near the viewport (run the render loop)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting)
        if (e.isIntersecting) setSeen(true)
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return { ref, seen, active }
}
