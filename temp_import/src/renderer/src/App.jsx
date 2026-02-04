import React, { useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'

import { useFetch } from './hooks/useFetch'
import { AuthProvider } from './context/AuthContext'

import { Menu } from './routes/components/Menu'
import { CambioDePrecios } from './routes/CambioDePrecios'
import { OfertasActivas } from './routes/OfertasActivas'
import { ImprimirListas } from './routes/ImprimirListas'
import { Transition } from './routes/components/Transition'
import MediaDestacado from './routes/components/MediaDestacado'
import OfertaA4 from './routes/components/OfertaA4'
import OfertaA5 from './routes/components/OfertaA5'
import { ApiError } from './routes/ApiError'
import EtiquetasA4 from './routes/components/EtiquetasA4'
import EtiquetasDesdeExcel from './routes/components/EtiquetasDesdeExcel'
import GenerarCartel from './routes/GenerarCartel'
import { ProtectedRoute } from './routes/components/ProtectedRoute'
import { API_URL } from './config'

import { Login } from './routes/Login' // Add this import

export const App = () => {
  const { data, error, fetchData } = useFetch()
  const navigate = useNavigate()

  useEffect(() => {
    // Mock ping check
    fetchData('mock-ping')
  }, [])

  useEffect(() => {
    if (error || (data && data.status !== 'ok')) {
      navigate('/api-error', { replace: true })
    }
  }, [data, error, navigate])

  return (
    <AuthProvider>
      <Routes>
        <Route path="/api-error" element={<ApiError />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Login />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/CambioDePrecios" element={<CambioDePrecios />} />
          <Route path="/OfertasActivas" element={<OfertasActivas />} />
          <Route path="/imprimir" element={<ImprimirListas />} />
          <Route path="/media-destacada" element={<MediaDestacado />} />
          <Route path="/OfertaA4" element={<OfertaA4 />} />
          <Route path="/OfertaA5" element={<OfertaA5 />} />
          <Route path="/etiquetas" element={<EtiquetasA4 />} />
          <Route path="/etiquetas-desde-excel" element={<EtiquetasDesdeExcel />} />
          <Route path="/generar-cartel" element={<GenerarCartel />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
