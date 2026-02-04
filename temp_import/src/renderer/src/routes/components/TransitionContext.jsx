import { createContext, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'

const TransitionContext = createContext()
export const useTransition = () => useContext(TransitionContext)

// eslint-disable-next-line react/prop-types
export const TransitionProvider = ({ children }) => {
  const [active, setActive] = useState(false)
  const navigate = useNavigate()

  const triggerTransition = (to, state = null) => {
    setActive(true)
    setTimeout(() => {
      navigate(to, { state }) // ⬅️ importante
    }, 400)
    setTimeout(() => {
      setActive(false)
    }, 600)
  }

  return (
    <TransitionContext.Provider value={{ triggerTransition }}>
      {children}
      <div className={`route-transition ${active ? 'active' : ''}`} />
    </TransitionContext.Provider>
  )
}
