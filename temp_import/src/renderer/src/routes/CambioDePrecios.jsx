import { useEffect, useState } from 'react'
import { BackButton } from './components/BackButton'
import { useFetch } from '../hooks/useFetch'
import { useFileDownload } from '../hooks/useFileDownload'
import '../styles/cambioDePrecios.css'

import { API_URL } from '../config'

export const CambioDePrecios = () => {
  const [fecha, setFecha] = useState('')
  const [filtroProveedor, setFiltroProveedor] = useState('')
  const [filtroMarca, setFiltroMarca] = useState('')
  const [filtroDescripcion, setFiltroDescripcion] = useState('')
  const [localData, setLocalData] = useState([])
  const { handleDownload, downloadingType } = useFileDownload()

  const { data, loading, error, fetchData } = useFetch()

  // Recuperar datos guardados
  useEffect(() => {
    const storedFecha = sessionStorage.getItem('fecha')
    const storedProveedor = sessionStorage.getItem('filtroProveedor')
    const storedMarca = sessionStorage.getItem('filtroMarca')
    const storedDescripcion = sessionStorage.getItem('filtroDescripcion')
    const storedCambios = sessionStorage.getItem('cambios')

    if (storedFecha) setFecha(storedFecha)
    if (storedProveedor) setFiltroProveedor(storedProveedor)
    if (storedMarca) setFiltroMarca(storedMarca)
    if (storedDescripcion) setFiltroDescripcion(storedDescripcion)
    if (storedCambios) setLocalData(JSON.parse(storedCambios))
  }, [])

  // Guardar datos al consultar
  const handleConsultar = () => {
    if (!fecha) return
    fetchData(`${API_URL}/cambios-precios?fecha=${fecha}`)
  }

  // Guardar en sessionStorage si cambia el fetch
  useEffect(() => {
    if (data?.cambios) {
      setLocalData(data.cambios)
      sessionStorage.setItem('cambios', JSON.stringify(data.cambios))
      sessionStorage.setItem('fecha', fecha)
    }
  }, [data])

  // Guardar filtros en tiempo real
  useEffect(() => {
    sessionStorage.setItem('filtroProveedor', filtroProveedor)
    sessionStorage.setItem('filtroMarca', filtroMarca)
    sessionStorage.setItem('filtroDescripcion', filtroDescripcion)
  }, [filtroProveedor, filtroMarca, filtroDescripcion])

  const cambios = localData || []

  const resultadosFiltrados = cambios.filter((item) => {
    const coincideProveedor = item.proveedor?.toLowerCase().includes(filtroProveedor.toLowerCase())
    const coincideMarca = item.marca?.toLowerCase().includes(filtroMarca.toLowerCase())
    const coincideDescripcion = item.descripcion
      ?.toLowerCase()
      .includes(filtroDescripcion.toLowerCase())
    return coincideDescripcion && coincideProveedor && coincideMarca
  })

  const handleDownloadExcel = () => {
    if (!fecha) return
    handleDownload(
      `${API_URL}/antitamper/reports/price-changes/excel?fecha=${fecha}`,
      `Cambio_de_Precios_${fecha}.xlsx`,
      'excel'
    )
  }

  const handleDescargarPDF = () => {
    if (!fecha) return
    handleDownload(
      `${API_URL}/antitamper/reports/price-changes/pdf?fecha=${fecha}`,
      `Cambio_de_Precios_${fecha}.pdf`,
      'pdf'
    )
  }
  {/* 
  const handleImprimir = () => {
    if (resultadosFiltrados.length === 0) return

    sessionStorage.setItem('cambios', JSON.stringify(cambios))
    sessionStorage.setItem('fecha', fecha)
    sessionStorage.setItem('filtroProveedor', filtroProveedor)
    sessionStorage.setItem('filtroMarca', filtroMarca)
    sessionStorage.setItem('filtroDescripcion', filtroDescripcion)

    triggerTransition('/imprimir', {
      datos: resultadosFiltrados,
      fecha
    })
  }

  const gandlePrintPrice = (item) => {
    triggerTransition('/media-destacada', {
      item // <-- aquí metes el objeto completo
    })
  }

  
  const handleImprimirEtiquetas = () => {
    if (resultadosFiltrados.length === 0) return

    sessionStorage.setItem('cambios', JSON.stringify(cambios))
    sessionStorage.setItem('fecha', fecha)
    sessionStorage.setItem('filtroProveedor', filtroProveedor)
    sessionStorage.setItem('filtroMarca', filtroMarca)
    sessionStorage.setItem('filtroDescripcion', filtroDescripcion)

    triggerTransition('/etiquetas', {
      datos: resultadosFiltrados,
      fecha
    })
  }
    */}

  const getFechaRango = () => {
    const hoy = new Date()

    const ayer = new Date(hoy)
    ayer.setDate(hoy.getDate() - 1)

    const manana = new Date(hoy)
    manana.setDate(hoy.getDate() + 1)

    const format = (date) => date.toISOString().split('T')[0]

    return {
      ayer: format(ayer),
      hoy: format(hoy),
      manana: format(manana)
    }
  }
  const { ayer, hoy, manana } = getFechaRango()

  return (
    <>
      <BackButton lugar="/menu" />
      <div className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
          <h2 className="CambioDePreciosH1 mb-3">Cambio de Precios</h2>
          <div className="CambioDePreciosForm">
            <input
              type="date"
              className="CambioDePreciosFecha"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              disabled={loading}
              min={ayer}
              max={manana}
            />
            <button
              className="CambioDePreciosButton"
              type="submit"
              onClick={handleConsultar}
              disabled={loading}
              style={{ cursor: loading ? 'not-allowed' : 'pointer', borderRadius: 0 }}
            >
              {loading ? 'Consultando...' : 'Consultar'}
            </button>
            <button
              className="CambioDePreciosButton"
              type="submit"
              onClick={handleDownloadExcel}
              disabled={true}
              style={{ cursor: 'not-allowed', borderRadius: 0, opacity: 0.6 }}
              title="Descarga deshabilitada en modo demo"
            >
              Descargar Excel
            </button>
            <button
              className="CambioDePreciosButton"
              type="submit"
              onClick={handleDescargarPDF}
              disabled={true}
              style={{ cursor: 'not-allowed', opacity: 0.6 }}
              title="Descarga deshabilitada en modo demo"
            >
              Descargar PDF
            </button>
          </div>
        </div>

        <div className="container">
          <div className="row mb-3 gx-2 align-items-center">
            <div className="col-md">
              <input
                type="text"
                className="form-control CambioDePreciosFiltros"
                placeholder="Filtrar por proveedor..."
                value={filtroProveedor}
                onChange={(e) => setFiltroProveedor(e.target.value)}
              />
            </div>
            <div className="col-md">
              <input
                type="text"
                className="form-control CambioDePreciosFiltros"
                placeholder="Filtrar por marca..."
                value={filtroMarca}
                onChange={(e) => setFiltroMarca(e.target.value)}
              />
            </div>
            <div className="col-md">
              <input
                type="text"
                className="form-control CambioDePreciosFiltros"
                placeholder="Filtrar por descripción..."
                value={filtroDescripcion}
                onChange={(e) => setFiltroDescripcion(e.target.value)}
              />
            </div>
            {/*
            <div className="col-auto">
              <button
                className="btn CambioDePreciosPrintButton fw-bold"
                onClick={handleImprimir}
                disabled={resultadosFiltrados.length === 0}
              >
                <i className="fa-solid fa-print mr-2"></i>
                Imprimir
              </button>
            </div>
             <div className="col-auto">}
                <div className="col-auto">
              <button
                className="btn CambioDePreciosPrintButton fw-bold"
                onClick={handleImprimirEtiquetas}
                disabled={resultadosFiltrados.length === 0}
              >
                <i className="fa-solid fa-tags mr-2"></i>
                Imprimir etiquetas
              </button>
            </div>
            <div className="col-auto">
              <button
                className="btn CambioDePreciosPrintButton fw-bold"
                onClick={() => triggerTransition('/etiquetas-desde-excel')}
              >
                <i className="fa-solid fa-pencil mr-2"></i>
                Etiquetas Manuales
              </button>
            </div>
            */}
          </div>
        </div>

        {error && <p className="CambioDePreciosError">Error al consultar {error}</p>}

        <div className="card p-3 shadow-sm rounded-4 border-0">
          <table className="table table-hover align-middle text-center mb-0">
            <thead>
              <tr className="text-secondary fw-semibold" style={{ fontSize: '0.95rem' }}>
                <th scope="col">#</th>
                <th scope="col">Código</th>
                <th scope="col">Proveedor</th>
                <th scope="col">Marca</th>
                <th scope="col">Descripción</th>
                <th scope="col">Precio</th>
                <th scope="col">Cód. de Barras</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center">
                    <div className="spinner-border CambioDePreciosSpinner" />
                  </td>
                </tr>
              ) : (
                resultadosFiltrados.map((item, index) => (
                  <tr key={item.codigo + item.cbarra}>
                    <td className="text-muted">{index + 1}</td>
                    <td className="text-muted">{item.codigo}</td>
                    <td className="text-start">{item.proveedor}</td>
                    <td className="text-start">{item.marca}</td>
                    <td className="text-start">{item.descripcion}</td>
                    <td className="d-flex justify-content-center align-items-center flex-column">
                      <span className="text-success precio">${item.precio.toFixed(2)} </span>
                      <i className="text-muted precio" title="Precio sin impuesto">
                        ${item.preciosinimp ? `${item.preciosinimp.toFixed(2)}` : '---'}
                      </i>
                    </td>
                    <td className="text-muted">{item.cbarra}</td>
                    <td>
                      <button
                        className="CambioDePreciosPrintButton"
                        onClick={() => gandlePrintPrice(item)}
                        disabled={loading}
                        title="Imprimir cartel de precio destacado"
                      >
                        <i className="fa-solid fa-print"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
