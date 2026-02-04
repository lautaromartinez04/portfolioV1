// src/routes/OfertasActivas.jsx
import React, { useState, useEffect } from 'react'
import { BackButton } from './components/BackButton'
import { useFetch } from '../hooks/useFetch'
import { useFileDownload } from '../hooks/useFileDownload'
import { useTransition } from './components/TransitionContext'
import '../styles/ofertasActivas.css'

import { API_URL } from '../config'

export const OfertasActivas = () => {
  // --- Estilos de impresión mínimos (oculta controles, deja tabla) ---
  const printCSS = `
    @media print {
      .no-print { display: none !important; }
      .print-area { display: block !important; }
      body { margin: 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ddd; padding: 6px; }
    }
  `

  // Estados
  const [fecha, setFecha] = useState('')
  const [localData, setLocalData] = useState([])
  const [tab, setTab] = useState('vigentes')
  const [searchTerm, setSearchTerm] = useState('')
  const [searchColumn, setSearchColumn] = useState('marca') // <= clave real en minúsculas
  const { handleDownload, downloadingType } = useFileDownload()
  const { data, loading, error, fetchData } = useFetch()
  const { triggerTransition } = useTransition()

  // 1) Al montar, recargo de sessionStorage si existe
  useEffect(() => {
    const sf = sessionStorage.getItem('ofertasFecha')
    const sd = sessionStorage.getItem('ofertasData')
    const st = sessionStorage.getItem('ofertasTab')
    const sTerm = sessionStorage.getItem('ofertasSearchTerm')
    const sCol = sessionStorage.getItem('ofertasSearchColumn')

    setFecha(sf || new Date().toISOString().slice(0, 10))
    if (sd) setLocalData(JSON.parse(sd))
    if (st) setTab(st)
    if (sTerm) setSearchTerm(sTerm)
    if (sCol) setSearchColumn(sCol)
  }, [])

  // 2) Cuando llega data nueva, guardo en state y en sessionStorage
  useEffect(() => {
    if (data?.cambios) {
      setLocalData(data.cambios)
      sessionStorage.setItem('ofertasData', JSON.stringify(data.cambios))
      sessionStorage.setItem('ofertasFecha', fecha)
    }
  }, [data, fecha])

  // 3) Guardo cambios de UI (tab, buscador) en sessionStorage
  useEffect(() => {
    sessionStorage.setItem('ofertasTab', tab)
  }, [tab])
  useEffect(() => {
    sessionStorage.setItem('ofertasSearchTerm', searchTerm)
  }, [searchTerm])
  useEffect(() => {
    sessionStorage.setItem('ofertasSearchColumn', searchColumn)
  }, [searchColumn])

  // Lógica de fetch
  const handleConsultar = () => {
    if (!fecha) return
    fetchData(`${API_URL}/promociones?fecha=${fecha}`)
  }

  const handleDownloadExcel = () => {
    if (!fecha) return
    handleDownload(
      `${API_URL}/antitamper/reports/promotions/excel?fecha=${fecha}`,
      `Cambio_de_Precios_${fecha}.xlsx`,
      'excel'
    )
  }

  const handleDownloadPDF = () => {
    if (!fecha) return
    handleDownload(
      `${API_URL}/antitamper/reports/promotions/pdf?fecha=${fecha}`,
      `Cambio_de_Precios_${fecha}.pdf`,
      'pdf'
    )
  }


  // Filtros por pestaña
  const nuevas = localData.filter((i) => i.tipo === 'NUEVA')
  const vigentes = localData.filter((i) => i.tipo === 'VIGENTE')
  const expiranHoy = localData.filter((i) => i.fecha_hasta === fecha)

  const list = tab === 'nuevas' ? nuevas : tab === 'vigentes' ? vigentes : expiranHoy

  // Búsqueda (normalizo a string y minúsculas)
  const filteredList = list.filter((item) => {
    if (!searchTerm.trim()) return true // sin filtro, muestra todo lo de la pestaña
    const raw = item?.[searchColumn]
    const val = raw == null ? '' : String(raw)
    return val.toLowerCase().includes(searchTerm.toLowerCase())
  })

  // Navegar a impresión individual
  const handleImprimirA4 = (item) => triggerTransition('/OfertaA4', { item })
  const handleImprimirA5 = (item) => triggerTransition('/OfertaA5', { item })

  // Imprimir la lista visible (respetando filtros/pestaña)
  {/*const handleImprimirLista = () => {
    window.print()
  }*/}

  return (
    <div className="ofertas-container">
      <style>{printCSS}</style>

      <div
        className="no-print"
        style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}
      >
        <BackButton lugar="/menu" />
        <h1 className="ofertasH1" style={{ margin: 0 }}>
          Ofertas
        </h1>
      </div>

      <div className="ofertas-form no-print">
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="ofertasFecha"
        />
        <button
          onClick={handleConsultar}
          disabled={loading}
          className="ofertasButton"
          style={{ cursor: loading ? 'not-allowed' : 'pointer', borderRadius: 0 }}
        >
          {loading ? 'Consultando...' : 'Consultar'}
        </button>
        <button
          onClick={handleDownloadExcel}
          className="ofertasButton"
          title="Descarga deshabilitada en modo demo"
          style={{ cursor: 'not-allowed', borderRadius: 0, opacity: 0.6 }}
          disabled={true}
        >
          Descargar Excel
        </button>
        <button
          onClick={handleDownloadPDF}
          className="ofertasButton"
          title="Descarga deshabilitada en modo demo"
          style={{ cursor: 'not-allowed', opacity: 0.6 }}
          disabled={true}
        >
          Descargar PDF
        </button>
        {/*
        <button
          onClick={handleImprimirLista}
          className="ofertasButton"
          title="Imprimir lista filtrada / vista actual"
          style={{}}
        >
          Imprimir lista
        </button>*/}
      </div>

      {error && <p className="ofertas-error no-print">Error al consultar promociones</p>}

      <div className="ofertas-tabs-search-container w-100 d-flex justify-content-center no-print">
        <div className="ofertas-tabs">
          <button
            className={`tab-button${tab === 'nuevas' ? ' active' : ''}`}
            onClick={() => setTab('nuevas')}
          >
            Nuevas
            {nuevas.length > 0 && <span className="badge-notif">{nuevas.length}</span>}
          </button>
          <button
            className={`tab-button${tab === 'vigentes' ? ' active' : ''}`}
            onClick={() => setTab('vigentes')}
          >
            Vigentes
          </button>
          <button
            className={`tab-button${tab === 'expiran' ? ' active' : ''}`}
            onClick={() => setTab('expiran')}
          >
            Expiran Hoy
            {expiranHoy.length > 0 && <span className="badge-notif">{expiranHoy.length}</span>}
          </button>

          <div className="ofertas-search-inline">
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ofertasSearchInput-inline"
            />
            <select
              value={searchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
              className="ofertasSearchSelect-inline"
            >
              {/* Values = claves reales del objeto */}
              <option value="marca">Marca</option>
              <option value="descripcion">Descripción</option>
              <option value="codigo_articulo">Código Artículo</option>
              <option value="codigo_barra">Código de Barra</option>
              <option value="cantidad_promo">Cantidad Promo</option>
              <option value="porcentaje_descuento">% Descuento</option>
              <option value="precio_actual">Precio Actual</option>
              <option value="precio_con_promo">Precio con Promo</option>
              <option value="fecha_desde">Desde</option>
              <option value="fecha_hasta">Hasta</option>
            </select>
          </div>
        </div>
      </div>

      {/* Área imprimible */}
      <div className="card p-3 shadow-sm rounded-4 border-0 print-area">
        {/* Encabezado para impresión */}
        <div className="no-print" />
        <div className="print-only" style={{ display: 'none' }}>
          <h2 style={{ margin: '0 0 8px' }}>
            Ofertas —{' '}
            {tab === 'nuevas' ? 'Nuevas' : tab === 'vigentes' ? 'Vigentes' : 'Expiran Hoy'}
          </h2>
          <div style={{ marginBottom: 12 }}>Fecha: {fecha || '-'}</div>
        </div>

        <table className="table table-hover align-middle text-center mb-0 ofec-table">
          <thead>
            <tr className="text-secondary fw-semibold" style={{ fontSize: '0.95rem' }}>
              <th>Código</th>
              <th>Marca</th>
              <th>Descripción</th>
              <th>C.Barras</th>
              <th>C.Promo</th>
              <th>Descuento</th>
              <th>Precios</th>
              <th>Desde / Hasta</th>
              <th className="no-print">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center">
                  <div className="spinner-border CambioDePreciosSpinner" />
                </td>
              </tr>
            ) : filteredList.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center">
                  --
                </td>
              </tr>
            ) : (
              filteredList.map((item, idx) => (
                <tr key={idx}>
                  <td className="text-muted">{item.codigo}</td>
                  <td className="text-muted">{item.marca}</td>
                  <td className="text-start">{item.descripcion}</td>
                  <td className="text-muted">{item.codigo_barra}</td>
                  <td>{item.cantidad_promo}</td>
                  <td>{item.porcentaje_descuento}%</td>
                  <td>
                    <div className="line-through text-danger">
                      ${Number(item.precio_actual).toFixed(2)}
                    </div>
                    <div className="text-success bolder">
                      ${Number(item.precio_con_promo).toFixed(2)}
                    </div>
                  </td>
                  <td>
                    {item.fecha_desde}
                    <br />
                    {item.fecha_hasta}
                  </td>
                  <td className="no-print">
                    <button
                      className="ofertas-Print-Btn mr-2"
                      title="Imprimir A4"
                      onClick={() => handleImprimirA4(item)}
                    >
                      <i className="fa-solid fa-print" />
                    </button>
                    <button
                      className="ofertas-Print-Btn"
                      title="Imprimir A5"
                      onClick={() => handleImprimirA5(item)}
                    >
                      <i className="fa-solid fa-print" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
