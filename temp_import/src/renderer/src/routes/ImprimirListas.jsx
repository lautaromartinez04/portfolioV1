import React from 'react'
import { useLocation } from 'react-router-dom'
import { BackButton } from './components/BackButton'
import '../styles/imprimirListas.css'

export const ImprimirListas = () => {
  const { state } = useLocation()
  const datos = state?.datos || []
  const fecha = state?.fecha || ''

  const handleImprimir = () => {
    // En navegador normal
    if (!window.electron?.ipcRenderer) {
      window.print()
      return
    }

    // En Electron: pedir impresión al proceso main (si lo tenés configurado)
    window.electron.ipcRenderer.send('print-page')
  }

  return (
    <div className="ImprimirContainer">
      {/* Barra superior con botón volver (no se imprime) */}
      <div className="NoPrint d-flex justify-content-between align-items-center mb-3">
        <BackButton lugar="/CambioDePrecios" />
      </div>

      {/* Botón Imprimir (no se imprime) */}
      <div className="NoPrint d-flex justify-content-center mb-3">
        <button className="ImprimirListasBtn" onClick={handleImprimir}>
          <i className="fa-solid fa-print mr-2"></i>
          Imprimir
        </button>
      </div>

      {/* Una sola "PáginaA4" lógica; las hojas físicas las corta la impresora */}
      <div className="PaginaA4">
        <h2 className="ImprimirTitulo">Listado de Cambios de Precios - {fecha}</h2>

        <table className="ImprimirTabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Proveedor</th>
              <th>Marca</th>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Cód. Barras</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((item, idx) => (
              <tr key={item.codigo + item.cbarra + (idx + 1)}>
                <td>{idx + 1}</td>
                <td>{item.codigo}</td>
                <td>{item.proveedor}</td>
                <td>{item.marca}</td>
                <td>{item.descripcion}</td>
                <td>${item.precio.toFixed(2)}</td>
                <td>{item.cbarra}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
