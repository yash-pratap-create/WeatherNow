import { useEffect, useRef } from 'react'

function StarrySky() {
  const canvasRef = useRef(null)
  const starsRef = useRef([])
  const shootingStarRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      generateStars()
    }

    // Generate stars randomly distributed across the screen
    const generateStars = () => {
      const numStars = Math.floor((canvas.width * canvas.height) / 8000) // Adaptive density
      const stars = []
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.8 + 0.6, // sizes between 0.6px and 2.4px
          baseOpacity: Math.random() * 0.6 + 0.2,
          opacity: 0,
          twinkleSpeed: Math.random() * 0.03 + 0.01,
          twinklePhase: Math.random() * Math.PI * 2,
          depth: Math.random() * 0.75 + 0.25, // depth layer for parallax (0.25 to 1.0)
        })
      }
      starsRef.current = stars
    }

    window.addEventListener('resize', resizeCanvas)
    resizeCanvas()

    // Shooting star helper
    const triggerShootingStar = () => {
      if (shootingStarRef.current) return // only one at a time

      const startX = Math.random() * (canvas.width * 0.7)
      const startY = Math.random() * (canvas.height * 0.4)
      const angle = Math.PI / 6 + Math.random() * (Math.PI / 12) // roughly 30-45 degrees down-right
      const speed = Math.random() * 12 + 8

      shootingStarRef.current = {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: Math.random() * 80 + 50,
        opacity: 1.0,
        fadeSpeed: Math.random() * 0.015 + 0.01,
      }

      // Schedule the next shooting star (every 8 to 18 seconds)
      setTimeout(triggerShootingStar, Math.random() * 10000 + 8000)
    }

    // Start the shooting star scheduler
    const initialTimeout = setTimeout(triggerShootingStar, 4000)

    let animationFrameId
    let time = 0

    // Animation render loop
    const render = () => {
      time += 1
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw all stars
      const stars = starsRef.current
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i]
        
        // Calculate dynamic twinkling opacity
        star.opacity = star.baseOpacity + Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.25
        if (star.opacity < 0.05) star.opacity = 0.05
        if (star.opacity > 1) star.opacity = 1

        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Render shooting star if active
      const ss = shootingStarRef.current
      if (ss) {
        ss.x += ss.vx
        ss.y += ss.vy
        ss.opacity -= ss.fadeSpeed

        if (ss.opacity <= 0 || ss.x > canvas.width || ss.y > canvas.height) {
          shootingStarRef.current = null
        } else {
          // Draw trail
          const grad = ctx.createLinearGradient(
            ss.x, ss.y, 
            ss.x - ss.vx * (ss.length / 10), ss.y - ss.vy * (ss.length / 10)
          )
          grad.addColorStop(0, `rgba(255, 255, 255, ${ss.opacity})`)
          grad.addColorStop(0.2, `rgba(168, 192, 248, ${ss.opacity * 0.7})`)
          grad.addColorStop(1, 'rgba(124, 106, 245, 0)')

          ctx.strokeStyle = grad
          ctx.lineWidth = 1.8
          ctx.beginPath()
          ctx.moveTo(ss.x, ss.y)
          ctx.lineTo(ss.x - ss.vx * 0.8, ss.y - ss.vy * 0.8)
          ctx.stroke()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      clearTimeout(initialTimeout)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

export default StarrySky
