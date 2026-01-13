import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { TodoBoard } from '@/components/organisms'

export function HomePage() {
  const headerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const tl = gsap.timeline()
    
    tl.fromTo(
      headerRef.current,
      { opacity: 0, y: -50 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
    )
    .fromTo(
      titleRef.current,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)' },
      '-=0.4'
    )
    .fromTo(
      subtitleRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
      '-=0.2'
    )
  }, [])

  return (
    <div className="min-h-screen bg-grid bg-fixed">
      <div className="fixed inset-0 bg-gradient-to-b from-[#bd34fe]/5 via-transparent to-[#41d1ff]/5 pointer-events-none" />
      
      <div className="relative container mx-auto px-4 py-12 max-w-6xl">
        <header ref={headerRef} className="text-center mb-12"> 
          <h1 
            ref={titleRef}
            className="text-5xl md:text-6xl font-bold mb-4 glow-text"
          >
            <span className="bg-gradient-to-r from-[#bd34fe] via-[#41d1ff] to-[#bd34fe] bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
              Sticky Notes
            </span>
          </h1>
          
          <p 
            ref={subtitleRef}
            className="text-xl text-gray-400 max-w-md mx-auto"
          >
            Organiza tu día de manera eficiente
          </p>
        </header>

        <TodoBoard />
      </div>
    </div>
  )
}
