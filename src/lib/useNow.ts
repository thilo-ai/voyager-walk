import { useEffect, useState } from 'react'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The current time, refreshed every `interval` ms, or once a second for reduced motion. */
export function useNow(interval: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), calm() ? Math.max(interval, 1000) : interval)
    return () => clearInterval(timer)
  }, [interval])
  return now
}
