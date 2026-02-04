import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFetch } from '../hooks/useFetch'
import '../styles/generarcartel.css'
import { BackButton } from './components/BackButton'

import { API_URL } from '../config'

const API_BASE = API_URL
const API_KEY =
  import.meta.env.VITE_API_KEY ||
  '<sjkï¿½lhfvE56B3RE-w9*gf5W-TG5ewr4-tW-*/w-*y57*/3-7*-7Y983598YU9Y82-g2e*-g85-*WY83-*8yu3-*21u5>'

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100
const money = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(Number(n || 0))

function inferMultiplierFromName(name) {
  const m = /lleve\s+(\d+)\s+pague\s+(\d+)/i.exec(name || '')
  if (!m) return null
  const lleve = Number(m[1]),
    pague = Number(m[2])
  if (lleve > 0 && pague > 0 && pague <= lleve) return pague / lleve
  return null
}

function computePromoUnitPrice(raw) {
  const precioNormal = Number(raw?.precio ?? 0)
  const promoPrecio = Number(raw?.promo_precio ?? raw?.promo?.precio ?? 0)
  const mult =
    Number(raw?.promo_multiplicador ?? raw?.promo?.multiplicador ?? 0) ||
    inferMultiplierFromName(raw?.promo_nombre)

  if (promoPrecio && Math.abs(promoPrecio - precioNormal) > 0.009) {
    return round2(promoPrecio)
  }
  if (mult && precioNormal) {
    return round2(precioNormal * mult)
  }
  return round2(precioNormal)
}

function mapArticuloToItem(raw) {
  if (!raw) return null

  const precioNormal = Number(raw.precio ?? 0)
  const tipoaccionRaw = String(raw.tipoaccion ?? '')
    .toUpperCase()
    .trim()

  const oferta_cantidad = Number(raw.oferta_cantidad ?? raw?.oferta?.cantidad ?? 0)
  const oferta_precio = Number(
    raw.oferta_precio ?? raw.oferta_precio_cantidad ?? raw?.oferta?.precio ?? 0
  )

  const promo_nombre = raw.promo_nombre ?? raw?.promo?.nombre ?? null
  const promo_cantidad = Number(raw.promo_cantidad ?? raw?.promo?.cantidad ?? 0)
  const promo_multiplicador = Number(raw.promo_multiplicador ?? raw?.promo?.multiplicador ?? 0)
  const promo_precio_unit = computePromoUnitPrice(raw)

  const tipoaccion =
    tipoaccionRaw === 'PROMO' || tipoaccionRaw === 'OFERTA' || tipoaccionRaw === 'PQUIEBRE'
      ? tipoaccionRaw
      : 'DEFAULT'

  // QUIEBRES (PQUIEBRE) - pueden ser ilimitados (quiebre1, quiebre2, quiebre3, ... quiebreN)
  const quiebres = []
  const quiebreData = raw.quiebre || {}

  // Iterar sobre todas las propiedades que empiecen con "quiebre"
  Object.keys(quiebreData).forEach((key) => {
    if (key.startsWith('quiebre')) {
      const q = quiebreData[key]
      if (q && q.cantidad && q.precio) {
        quiebres.push({
          cantidad: Number(q.cantidad),
          precio: round2(Number(q.precio))
        })
      }
    }
  })

  return {
    codigo: raw.codigo ?? 0,
    marca: String(raw.marca ?? '').trim(),
    descripcion: String(raw.descripcion ?? '').trim(),
    precio: precioNormal,
    preciosinimp: Number(raw.preciosinimp ?? 0),
    cbarra: String(raw.cbarra ?? '').trim(),
    proveedor: raw.proveedor ?? '',
    tipoaccion,
    oferta: {
      cantidad: oferta_cantidad,
      precio: round2(oferta_precio)
    },
    promo: {
      nombre: promo_nombre,
      cantidad: promo_cantidad,
      multiplicador: promo_multiplicador,
      precio_unit: promo_precio_unit
    },
    quiebres
  }
}

export default function GenerarCartel() {
  const navigate = useNavigate()
  const { data, loading, error, fetchData } = useFetch()

  const [codigo, setCodigo] = useState('')
  const [cbarra, setCbarra] = useState('')
  const [tipoCartel, setTipoCartel] = useState('OfertaA4')
  const [articulo, setArticulo] = useState(null)

  const handleBuscar = async () => {
    const qCodigo = codigo?.trim() || '0'
    const qCbarra = cbarra?.trim() || ''
    const url = `${API_BASE}/articulo?codigo=${encodeURIComponent(
      qCodigo
    )}&cbarra=${encodeURIComponent(qCbarra)}`
    console.log('Buscando artículo en:', url)
    // Let useFetch handle the token automatically
    await fetchData(url)
  }

  useEffect(() => {
    console.log('Data recibida:', data)
    console.log('Error:', error)
    if (!data) return
    const first = Array.isArray(data) ? data[0] : data
    console.log('Artículo mapeado:', first)
    setArticulo(mapArticuloToItem(first))
  }, [data, error])

  const handleIrAPrevia = () => {
    if (!articulo) return
    const state = { item: articulo, source: 'lookup' }
    if (tipoCartel === 'OfertaA4') navigate('/OfertaA4', { state })
    else if (tipoCartel === 'OfertaA5') navigate('/OfertaA5', { state })
    else navigate('/media-destacada', { state })
  }

  return (
    <div className="generar-cartel container" style={{ maxWidth: 720, margin: '24px auto' }}>
      <h2 className="generar-cartel-title">Generar cartel</h2>
      <h3>Codigo de barra o codigo de articulo</h3>

      <div className="generar-cartel-form card" style={{ display: 'grid', gap: 12 }}>
        <label className="generar-cartel-label">
          Código de artículo
          <input
            className="generar-cartel-input"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ej. ART-001"
          />
        </label>
        <label className="generar-cartel-label">
          Código de barras
          <input
            className="generar-cartel-input"
            value={cbarra}
            onChange={(e) => setCbarra(e.target.value)}
            placeholder="Ej. 123456789"
          />
        </label>

        <label className="generar-cartel-label">
          Tipo de cartel
          <select
            className="generar-cartel-select"
            value={tipoCartel}
            onChange={(e) => setTipoCartel(e.target.value)}
          >
            <option value="OfertaA4">OfertaA4</option>
            <option value="OfertaA5">OfertaA5</option>
            <option value="MediaDestacado">MediaDestacado</option>
          </select>
        </label>

        <div className="generar-cartel-buttons" style={{ display: 'flex', gap: 8 }}>
          <button className="btn generar-cartel-button" onClick={handleBuscar} disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar artículo'}
          </button>
          <button
            className="btn generar-cartel-button "
            onClick={handleIrAPrevia}
            disabled={!articulo || loading}
          >
            Previsualizar
          </button>
        </div>

        {error && (
          <div className="generar-cartel-error" style={{ color: 'crimson' }}>
            Error: {String(error)}
          </div>
        )}

        {articulo && (
          <div className="generar-cartel-preview card" style={{ background: '#f8fafc' }}>
            <b>Previa de datos obtenidos</b>
            <div>
              <b>Código:</b> {articulo.codigo} — <b>CB:</b> {articulo.cbarra}
            </div>
            <div>
              <b>Marca:</b> {articulo.marca}
            </div>
            <div>
              <b>Descripción:</b> {articulo.descripcion}
            </div>
            <div>
              <b>Precio góndola:</b> {money(articulo.precio)}
            </div>
            <div>
              <b>Tipo acción:</b> {articulo.tipoaccion}
            </div>

            {articulo.tipoaccion === 'OFERTA' && (
              <div className="generar-cartel-oferta">
                <b>Oferta:</b> desde {articulo.oferta.cantidad} u. — {money(articulo.oferta.precio)}{' '}
                c/u
              </div>
            )}

            {articulo.tipoaccion === 'PROMO' && (
              <div className="generar-cartel-promo">
                <b>Promo:</b> {articulo.promo.nombre || '(sin nombre)'} — lleva{' '}
                {articulo.promo.cantidad} → {money(articulo.promo.precio_unit)} c/u
              </div>
            )}

            {articulo.tipoaccion === 'DEFAULT' && (
              <div className="generar-cartel-default">
                <i>Sin acción especial (cartel por defecto)</i>
              </div>
            )}

            {articulo.tipoaccion === 'PQUIEBRE' && (
              <div className="generar-cartel-quiebres">
                <b style={{ marginBottom: '0px' }}>Puntos de Quiebre:</b>
                {articulo.quiebres && articulo.quiebres.length > 0 ? (
                  <ul style={{ margin: '0px 0', paddingLeft: '20px' }}>
                    {articulo.quiebres.map((q, idx) => (
                      <li key={idx}>
                        {q.cantidad} unidades → {money(q.precio)} c/u
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div>
                    <i>No hay quiebres definidos</i>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <BackButton lugar="/menu" />
    </div>
  )
}
