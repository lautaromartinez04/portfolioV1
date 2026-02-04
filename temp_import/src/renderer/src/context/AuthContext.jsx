import { createContext, useState, useEffect, useContext } from 'react'
import { API_URL } from '../config'

const AuthContext = createContext()

export const useAuth = () => {
  return useContext(AuthContext)
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const login = async (username, password) => {
    try {
      // Mock login - Accept any credentials, or specifically 'demo'
      console.log('Mocking Login for user:', username);
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay

      const mockData = {
        access_token: "mock-token-12345",
        usuario: username,
        rol: "admin"
      }

      setToken(mockData.access_token)
      setUser({
        usuario: mockData.usuario,
        rol: mockData.rol
      })

      sessionStorage.setItem('token', mockData.access_token)
      sessionStorage.setItem(
        'user',
        JSON.stringify({
          usuario: mockData.usuario,
          rol: mockData.rol
        })
      )
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
  }

  // Restore session from sessionStorage
  useEffect(() => {
    const storedToken = sessionStorage.getItem('token')
    const storedUser = sessionStorage.getItem('user')

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  // Inactivity Timer (2 minutes)
  // Inactivity Timer (2 minutes)
  useEffect(() => {
    if (!token) return

    let lastActivity = Date.now()
    const TIMEOUT_MS = 2 * 60 * 1000 // 2 minutes

    const checkInactivity = () => {
      if (Date.now() - lastActivity > TIMEOUT_MS) {
        console.log('Session timed out due to inactivity')
        logout()
      }
    }

    const updateActivity = (e) => {
      // Only reset timer if the app is focused (for mousemove/scroll)
      // Click/Keydown/Focus essentially imply focus or interaction we shouldn't ignore
      if (e.type === 'mousemove' || e.type === 'scroll') {
        if (document.hasFocus()) {
          lastActivity = Date.now()
        }
      } else {
        // click, keydown, focus always count
        lastActivity = Date.now()
      }
    }

    // Check every second
    const intervalId = setInterval(checkInactivity, 1000)

    // Events to detect activity
    window.addEventListener('mousemove', updateActivity)
    window.addEventListener('keydown', updateActivity)
    window.addEventListener('click', updateActivity)
    window.addEventListener('scroll', updateActivity)
    window.addEventListener('focus', updateActivity) // Also reset when window gains focus

    return () => {
      clearInterval(intervalId)
      window.removeEventListener('mousemove', updateActivity)
      window.removeEventListener('keydown', updateActivity)
      window.removeEventListener('click', updateActivity)
      window.removeEventListener('scroll', updateActivity)
      window.removeEventListener('focus', updateActivity)
    }
  }, [token])

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    logout
  }

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>
}
