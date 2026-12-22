'use client'

import { useEffect, useRef } from 'react'

export default function QuickOrderPage() {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    function resize() {
      if (!el) return
      const height = window.visualViewport?.height ?? window.innerHeight
      el.style.height = Math.max(240, height - el.getBoundingClientRect().top) + 'px'
    }
    resize()
    window.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('resize', resize)
    }
  }, [])
  return (
    <div className="-m-4 md:-m-6">
      <iframe ref={frame} className="block w-full border-0 h-[calc(100dvh-56px)]" title="智慧訂單助手" src="/order-desk/index.html?v=3" />
    </div>
  )
}


