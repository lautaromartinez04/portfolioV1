import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import '../../styles/transition.css'

export const Transition = () => {
  const location = useLocation()
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    setIsAnimating(true)
    const timer = setTimeout(() => {
      setIsAnimating(false)
    }, 600) // debe coincidir con la duración del CSS

    return () => clearTimeout(timer)
  }, [location.pathname])

  return <div className={`route-transition ${isAnimating ? 'active' : ''}`}></div>
}
