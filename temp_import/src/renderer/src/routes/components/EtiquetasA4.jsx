import React from 'react'
import { useLocation } from 'react-router-dom'
import '../../styles/etiquetasA4.css'
import { BackButton } from './BackButton'
import { useState } from 'react'

export default function EtiquetasA4() {
  const location = useLocation()
  const datos = location.state?.datos || []
  const [selectedPages, setSelectedPages] = useState([])
  const [activePage, setActivePage] = useState(0)

  const handlePrint = () => {
    const allPages = document.querySelectorAll('.pagina')
    allPages.forEach((page, index) => {
      page.style.display =
        selectedPages.length === 0 || selectedPages.includes(index) ? 'grid' : 'none'
    })

    window.print()

    // Restaurar visibilidad
    allPages.forEach((page) => {
      page.style.display = 'grid'
    })
  }

  const togglePageSelection = (index) => {
    setSelectedPages((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  // Agrupar etiquetas en bloques de 21 por hoja
  const chunkedData = []
  for (let i = 0; i < datos.length; i += 18) {
    chunkedData.push(datos.slice(i, i + 18))
  }

  return (
    <>
      <div className="no-print">
        <BackButton lugar="/CambioDePrecios" />
      </div>
      <div className="no-print p-3 text-center">
        <h2 className="EtiquetasTitulo">Impresion de etiquetas</h2>
        <p className="EtiquetasSubtitulo">Total de hojas: {chunkedData.length}</p>
        <button className="EtiquetasPrint-Btn" onClick={handlePrint}>
          <i className="fa-solid fa-print me-2"></i>
          Imprimir
        </button>
      </div>

      {chunkedData.map((bloque, pageIndex) => (
        <div className="pagina" id={`pagina-${pageIndex}`} key={pageIndex}>
          {bloque.map((item, index) => (
            <div className="etiqueta" key={index}>
              <div className="linea marca">{item.marca}</div>
              <div className="linea descripcion">{item.descripcion}</div>
              <div className="linea cbarra">{`*${item.cbarra}*`}</div>
              <div className="linea precio-sin-imp">
                Precio s/imp nacionales:{' '}
                {isNaN(parseFloat(item.preciosinimp))
                  ? '---'
                  : `$${parseFloat(item.preciosinimp).toFixed(2)}`}
              </div>
              <div className="linea precio-final">
                {isNaN(parseFloat(item.precio)) ? '---' : `$${parseFloat(item.precio).toFixed(2)}`}
              </div>
            </div>
          ))}
        </div>
      ))}

      <div className="sidebar-etiquetas no-print">
        {chunkedData.map((_, index) => (
          <div
            key={index}
            className={`sidebar-hoja ${activePage === index ? 'activa' : ''} ${
              selectedPages.includes(index) ? 'seleccionada' : ''
            }`}
            onClick={() => {
              document.getElementById(`pagina-${index}`)?.scrollIntoView({ behavior: 'smooth' })
              setActivePage(index)
            }}
            onMouseEnter={() => setActivePage(index)}
          >
            <input
              type="checkbox"
              className="checkbox-overlay"
              checked={selectedPages.includes(index)}
              onChange={() => togglePageSelection(index)}
            />
          </div>
        ))}
      </div>
    </>
  )
}
