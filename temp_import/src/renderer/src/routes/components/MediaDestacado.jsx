import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Draggable from 'react-draggable'
import { Rnd } from 'react-rnd'
import '../../styles/MediaDestacado.css'
import DestacadoBg from '../../media/Destacada.jpg'
import { BackButton } from './BackButton'

// helpers (alineados con A4/A5)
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

function MediaDestacado() {
  const location = useLocation()
  const state = location.state || {}
  const item = state.item || state || {}

  const tipoAccion = String(item?.tipoaccion || '')
    .toUpperCase()
    .trim()

  // Base robusta (igual que A4/A5)
  const marca = (item?.marca ?? item?.brand ?? '').toString().trim() || 'Marca predeterminada'
  const descripcion =
    (item?.descripcion ?? item?.description ?? '').toString().trim() || 'Descripción predeterminada'
  const precioNormal = Number(item?.precio ?? item?.price ?? 0)

  // OFERTA
  const ofertaCantidad = Number(item?.oferta?.cantidad ?? item?.oferta_cantidad ?? 0)
  const ofertaPrecio = Number(
    item?.oferta?.precio ?? item?.oferta_precio ?? item?.oferta_precio_cantidad ?? 0
  )

  // PROMO
  const promoCantidad = Number(item?.promo?.cantidad ?? item?.promo_cantidad ?? 0)
  const promoNombre = (item?.promo?.nombre ?? item?.promo_nombre ?? '') + ''
  const promoMultiplicador =
    Number(item?.promo?.multiplicador ?? item?.promo_multiplicador ?? 0) ||
    inferMultiplierFromName(promoNombre)
  const promoPrecioRaw = Number(item?.promo?.precio ?? item?.promo_precio ?? 0)

  const promoUnit = (() => {
    if (promoPrecioRaw && Math.abs(promoPrecioRaw - precioNormal) > 0.009)
      return round2(promoPrecioRaw)
    if (promoMultiplicador && precioNormal) return round2(precioNormal * promoMultiplicador)
    return round2(precioNormal)
  })()

  // QUIEBRES (PQUIEBRE)
  const quiebres = item?.quiebres || []

  // precio grande inicial (alineado a A4)
  const initialPriceStr = (() => {
    if (tipoAccion === 'PROMO') return String(promoUnit)
    if (tipoAccion === 'OFERTA') return String(ofertaPrecio || precioNormal)
    if (tipoAccion === 'PQUIEBRE' && quiebres.length > 0) {
      // Usar el precio del último quiebre (el más bajo)
      return String(quiebres[quiebres.length - 1].precio)
    }
    return precioNormal ? String(precioNormal) : ''
  })()

  // 1. Unificar lista de "detalles" para mostrar en el cuadro
  const detailsList = (() => {
    if (tipoAccion === 'PQUIEBRE') return quiebres
    if (tipoAccion === 'PROMO' && promoCantidad > 0) {
      return [{ cantidad: promoCantidad, precio: promoUnit }]
    }
    // SOLO mostrar box detalles si es oferta > 1 unidad
    if (tipoAccion === 'OFERTA' && ofertaCantidad > 1) {
      return [{ cantidad: ofertaCantidad, precio: ofertaPrecio || precioNormal }]
    }
    return []
  })()

  // 2. Cantidad objetivo para el texto "Llevando X unidades"
  const targetQty = (() => {
    if (tipoAccion === 'PQUIEBRE' && quiebres.length > 0)
      return quiebres[quiebres.length - 1].cantidad
    if (tipoAccion === 'PROMO') return promoCantidad
    // SOLO mostrar "Llevando X" si es Oerta > 1 unidad
    if (tipoAccion === 'OFERTA') return ofertaCantidad > 1 ? ofertaCantidad : 0
    return 0
  })()

  // Valores iniciales UI (libres, no forzados)
  const initialIncludeCU = !!item.includeCU
  const initialIncludeKG = !!item.includeKG
  const initialLogo = item.logo || ''

  // State contenido
  const [brand, setBrand] = useState(marca)
  const [description, setDescription] = useState(descripcion)
  const [price, setPrice] = useState(initialPriceStr)
  const [includeCU, setIncludeCU] = useState(initialIncludeCU)
  const [includeKG, setIncludeKG] = useState(initialIncludeKG)
  const [logo] = useState(initialLogo)

  // Estilos
  const [brandStyle, setBrandStyle] = useState({ fontSize: 120, fontWeight: 'bold' })
  const [descStyle, setDescStyle] = useState({ fontSize: 50, fontWeight: 'normal' })
  const [priceStyle, setPriceStyle] = useState({ fontSize: 110, fontWeight: 'bold' })

  // Posiciones
  const [brandPos, setBrandPos] = useState({ x: 50, y: 50 })
  const [descPos, setDescPos] = useState({ x: 50, y: 100 })
  const [pricePos, setPricePos] = useState({ x: 120, y: 150 })

  // LEYENDA (PROMO/OFERTA)
  const buildLegend = () => {
    // Ya no generamos leyenda automática larga para PROMO/OFERTA/PQUIEBRE
    // porque ahora usamos el cuadro de detalles.
    return null
  }
  const [legend, setLegend] = useState(buildLegend())
  const [legendStyle, setLegendStyle] = useState({
    fontSize: 22,
    fontWeight: '700',
    width: '90%',
    textAlign: 'center'
  })
  const [legendPos, setLegendPos] = useState({ x: 30, y: 210 })

  // Quiebres (PQUIEBRE)
  const [quiebresStyle, setQuiebresStyle] = useState({ fontSize: 28, fontWeight: 'bold' })
  const [quiebresPos, setQuiebresPos] = useState({ x: 30, y: 280 })

  // Logo
  const [logoPos, setLogoPos] = useState({ x: 100, y: 250 })
  const [logoDims, setLogoDims] = useState({ width: 100, height: 100 })

  const [showGuide, setShowGuide] = useState(false)

  // Imagen extra controlada
  const [extraImage, setExtraImage] = useState(null)

  // Refs / medidas
  const containerRef = useRef(null)
  const brandRef = useRef(null)
  const descRef = useRef(null)
  const priceRef = useRef(null)
  const legendRef = useRef(null)
  const quiebresRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.getBoundingClientRect().width)
    }
  }, [])

  // Re-sync si cambia item (como en A4/A5)
  useEffect(() => {
    const marca = (item?.marca ?? item?.brand ?? '').toString().trim() || 'Marca predeterminada'
    const descripcion =
      (item?.descripcion ?? item?.description ?? '').toString().trim() ||
      'Descripción predeterminada'
    const precioNormal = Number(item?.precio ?? item?.price ?? 0)

    const promoNombre = (item?.promo?.nombre ?? item?.promo_nombre ?? '') + ''
    const promoMultiplicador =
      Number(item?.promo?.multiplicador ?? item?.promo_multiplicador ?? 0) ||
      inferMultiplierFromName(promoNombre)
    const promoPrecioRaw = Number(item?.promo?.precio ?? item?.promo_precio ?? 0)
    const promoUnit = (() => {
      if (promoPrecioRaw && Math.abs(promoPrecioRaw - precioNormal) > 0.009)
        return round2(promoPrecioRaw)
      if (promoMultiplicador && precioNormal) return round2(precioNormal * promoMultiplicador)
      return round2(precioNormal)
    })()

    const ofertaPrecio = Number(
      item?.oferta?.precio ?? item?.oferta_precio ?? item?.oferta_precio_cantidad ?? 0
    )
    const tipoAccion = String(item?.tipoaccion || '')
      .toUpperCase()
      .trim()

    const initialPriceStr = (() => {
      if (tipoAccion === 'PROMO') return String(promoUnit)
      if (tipoAccion === 'OFERTA') return String(ofertaPrecio || precioNormal)
      return precioNormal ? String(precioNormal) : ''
    })()

    setBrand(marca)
    setDescription(descripcion)
    setPrice(initialPriceStr)
    setLegend(buildLegend())
    // (no tocamos includeCU/includeKG para respetar lo que el usuario ya tildó)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(item)])

  // Imprimir
  const handlePrint = () => window.print()

  // Precio grande (sufijo SOLO según checkboxes)
  const formatPrice = () => {
    if (!price) return null
    const raw = String(price).replace(',', '.')
    const num = parseFloat(raw)
    if (isNaN(num)) return `$${price}`

    const [intPart, decPart] = num.toFixed(2).split('.')
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

    const suffix = includeCU ? 'c/u' : includeKG ? 'KG' : null

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          fontSize: 'inherit'
        }}
      >
        <span>${formattedInt}</span>
        {suffix ? (
          <span
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              marginLeft: '0.1em',
              lineHeight: 1
            }}
          >
            <span style={{ fontSize: '0.5em' }}>{decPart}</span>
            <span style={{ fontSize: '0.5em' }}>{suffix}</span>
          </span>
        ) : (
          <sup style={{ fontSize: '0.5em', marginLeft: '0.1em' }}>{decPart}</sup>
        )}
      </span>
    )
  }

  // Drag handlers con snap al centro
  const makeHandlers = (ref, setPos) => ({
    onDrag: (e, data) => {
      const w = ref.current?.getBoundingClientRect().width || 0
      const centerElem = data.x + w / 2
      const centerCont = containerWidth / 2
      setShowGuide(Math.abs(centerElem - centerCont) <= 1)
      setPos({ x: data.x, y: data.y })
    },
    onStop: (e, data) => {
      const w = ref.current?.getBoundingClientRect().width || 0
      const centerElem = data.x + w / 2
      const centerCont = containerWidth / 2
      const x = Math.abs(centerElem - centerCont) <= 1 ? Math.round(centerCont - w / 2) : data.x
      setPos({ x, y: data.y })
      setShowGuide(false)
    }
  })

  const brandHandlers = makeHandlers(brandRef, setBrandPos)
  const descHandlers = makeHandlers(descRef, setDescPos)
  const priceHandlers = makeHandlers(priceRef, setPricePos)
  const legendHandlers = makeHandlers(legendRef, setLegendPos)
  const quiebresHandlers = makeHandlers(quiebresRef, setQuiebresPos)

  // Imagen extra input
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const src = URL.createObjectURL(file)

    const img = new Image()
    img.onload = () => {
      const maxW = 400
      const scale = img.width > maxW ? maxW / img.width : 1
      setExtraImage({
        src,
        x: 200,
        y: 200,
        width: Math.round(img.width * scale),
        height: Math.round(img.height * scale),
        loaded: true,
        selected: true
      })
    }
    img.src = src

    e.target.value = ''
  }

  // Handles
  const invisibleHandle = {
    width: '10px',
    height: '10px',
    background: 'transparent',
    border: 'none'
  }
  const resizeHandles = {
    topLeft: invisibleHandle,
    topRight: invisibleHandle,
    bottomLeft: invisibleHandle,
    bottomRight: invisibleHandle
  }

  const cornerHandle = {
    width: '12px',
    height: '12px',
    background: '#000',
    border: '2px solid #fff',
    borderRadius: '50%',
    boxSizing: 'border-box'
  }
  const extraResizeHandles = {
    topLeft: cornerHandle,
    topRight: cornerHandle,
    bottomLeft: cornerHandle,
    bottomRight: cornerHandle
  }

  // CSS interno
  const internalCSS = `
    @media print {
      .destacado-no-print { display: none !important; }
      .no-print-border   { border: none !important; outline: none !important; box-shadow: none !important; }
    }
    .preview-wrapper, .destacado-offer-page { overflow: visible !important; }
  `

  return (
    <>
      <style>{internalCSS}</style>

      <div className="OfertaA4-backButton destacado-no-print">
        <BackButton lugar="-1" />
      </div>

      <div style={{ display: 'flex', height: '100vh' }}>
        {/* PREVIEW */}
        <div
          className="preview-wrapper"
          style={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'visible'
          }}
        >
          <div
            className="destacado-offer-page"
            ref={containerRef}
            style={{ position: 'relative', overflow: 'visible' }}
          >
            <img src={DestacadoBg} alt="Fondo" className="destacado-offer-bg" />

            {showGuide && (
              <div
                style={{
                  position: 'absolute',
                  left: containerWidth / 2,
                  top: 0,
                  bottom: 0,
                  borderLeft: '1px solid red',
                  pointerEvents: 'none'
                }}
              />
            )}

            {/* Marca */}
            <Draggable
              handle=".handle-brand"
              defaultPosition={brandPos}
              onDrag={brandHandlers.onDrag}
              onStop={brandHandlers.onStop}
            >
              <div
                ref={brandRef}
                className="handle-brand destacado-text-brand"
                style={{
                  position: 'absolute',
                  cursor: 'move',
                  fontSize: `${brandStyle.fontSize}pt`,
                  fontWeight: brandStyle.fontWeight,
                  display: 'inline-block'
                }}
              >
                {brand}
              </div>
            </Draggable>

            {/* Descripción */}
            <Draggable
              handle=".handle-desc"
              defaultPosition={descPos}
              onDrag={descHandlers.onDrag}
              onStop={descHandlers.onStop}
            >
              <div
                ref={descRef}
                className="handle-desc destacado-text-description"
                style={{
                  position: 'absolute',
                  cursor: 'move',
                  fontSize: `${descStyle.fontSize}pt`,
                  fontWeight: descStyle.fontWeight,
                  whiteSpace: 'pre-wrap',
                  textAlign: 'center',
                  display: 'inline-block'
                }}
              >
                {description}
              </div>
            </Draggable>

            {/* Leyenda (PROMO/OFERTA) — EDITABLE */}
            {legend && (
              <Draggable
                handle=".handle-legend"
                defaultPosition={legendPos}
                onDrag={legendHandlers.onDrag}
                onStop={legendHandlers.onStop}
              >
                <div
                  ref={legendRef}
                  className="handle-legend destacado-legend"
                  style={{
                    position: 'absolute',
                    cursor: 'move',
                    fontSize: `${legendStyle.fontSize}pt`,
                    fontWeight: legendStyle.fontWeight,
                    width: legendStyle.width,
                    textAlign: legendStyle.textAlign,
                    display: 'inline-block'
                  }}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => setLegend(e.currentTarget.textContent ?? '')}
                  onBlur={(e) => setLegend((e.currentTarget.textContent ?? '').trim())}
                  title="Doble clic para editar; arrastrá para mover"
                  aria-label="Leyenda de promoción/oferta"
                >
                  {legend}
                </div>
              </Draggable>
            )}

            {/* Precio */}
            <Draggable
              handle=".handle-price"
              defaultPosition={pricePos}
              onDrag={priceHandlers.onDrag}
              onStop={priceHandlers.onStop}
            >
              <div
                ref={priceRef}
                className="handle-price destacado-text-price"
                style={{
                  position: 'absolute',
                  cursor: 'move',
                  fontSize: `${priceStyle.fontSize}pt`,
                  fontWeight: priceStyle.fontWeight,
                  display: 'inline-block'
                }}
              >
                <div>{formatPrice()}</div>
                {['PQUIEBRE', 'PROMO', 'OFERTA'].includes(tipoAccion) && targetQty > 0 && (
                  <div
                    style={{
                      fontSize: '0.35em',
                      fontWeight: 'bold',
                      marginTop: '-1em',
                      textAlign: 'center',
                      width: 'auto'
                    }}
                  >
                    Llevando {targetQty} unidades
                  </div>
                )}
              </div>
            </Draggable>

            {/* Cuadro de Detalles (PQUIEBRE, PROMO, OFERTA) - Lista drageable */}
            {detailsList.length > 0 && (
              <Draggable
                handle=".handle-quiebres"
                defaultPosition={quiebresPos}
                onDrag={quiebresHandlers.onDrag}
                onStop={quiebresHandlers.onStop}
              >
                <div
                  ref={quiebresRef}
                  className="handle-quiebres"
                  style={{
                    position: 'absolute',
                    cursor: 'move',
                    fontSize: `${quiebresStyle.fontSize}pt`,
                    fontWeight: quiebresStyle.fontWeight,
                    background: 'rgba(255, 255, 255, 0.95)',
                    textAlign: 'center',
                    padding: '14px 18px',
                    borderRadius: '8px',
                    border: '2px solid #333',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    display: 'inline-block'
                  }}
                >
                  {/*<div style={{ marginBottom: '2px', fontSize: '1.2em', fontWeight: 'bold', color: '#333' }}>Llevando:</div>*/}
                  {/* Precio normal por unidad */}
                  {!(tipoAccion === 'OFERTA' && ofertaCantidad === 1) && (
                    <div style={{ marginBottom: '2px', lineHeight: 1.3 }}>
                      1 unidad → {money(precioNormal)} c/u
                    </div>
                  )}
                  {/* Detalles (Quiebres / Promo / Oferta) */}
                  {detailsList.map((q, idx) => (
                    <div
                      key={idx}
                      style={{
                        marginBottom: idx < detailsList.length - 1 ? '2px' : '0',
                        lineHeight: 1.3
                      }}
                    >
                      {q.cantidad} unidades → {money(q.precio)} c/u
                    </div>
                  ))}
                </div>
              </Draggable>
            )}

            {/* LOGO opcional */}
            {logo && (
              <Rnd
                className="no-print-border"
                size={{ width: logoDims.width, height: logoDims.height }}
                position={{ x: logoPos.x, y: logoPos.y }}
                onDragStop={(e, d) => setLogoPos({ x: d.x, y: d.y })}
                onResizeStop={(e, dir, ref, delta, position) => {
                  setLogoDims({
                    width: parseInt(ref.style.width, 10),
                    height: parseInt(ref.style.height, 10)
                  })
                  setLogoPos(position)
                }}
                resizeHandleStyles={resizeHandles}
                style={{ border: '1px dashed #999', background: 'transparent' }}
              >
                <img
                  src={logo}
                  alt="Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                  draggable={false}
                />
              </Rnd>
            )}

            {/* IMAGEN EXTRA */}
            {extraImage && (
              <Rnd
                className="no-print-border"
                size={{ width: extraImage.width, height: extraImage.height }}
                position={{ x: extraImage.x, y: extraImage.y }}
                onDragStop={(e, d) => setExtraImage((img) => ({ ...img, x: d.x, y: d.y }))}
                onResizeStop={(e, dir, ref, delta, position) =>
                  setExtraImage((img) => ({
                    ...img,
                    width: parseInt(ref.style.width, 10),
                    height: parseInt(ref.style.height, 10),
                    x: position.x,
                    y: position.y
                  }))
                }
                lockAspectRatio
                resizeHandleStyles={extraResizeHandles}
                style={{
                  outline: extraImage.selected ? '2px dashed #0af' : 'none',
                  background: 'transparent',
                  boxSizing: 'border-box',
                  cursor: extraImage.selected ? 'move' : 'default'
                }}
                onMouseDown={() => setExtraImage((img) => ({ ...img, selected: true }))}
              >
                <img
                  src={extraImage.src}
                  alt="Extra"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    pointerEvents: 'none'
                  }}
                  draggable={false}
                />
              </Rnd>
            )}
          </div>
        </div>

        {/* CONTROLES */}
        <div
          className="destacado-no-print Destacado-controls"
          style={{
            width: 300,
            padding: 16,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            overflowY: 'auto'
          }}
        >
          <div className="Destacado-Edit-Box">
            <label>Marca:</label>
            <input
              type="text"
              value={brand}
              readOnly
              style={{ width: '100%', marginBottom: 8, opacity: 0.7, cursor: 'not-allowed' }}
            />
            <label>Tamaño (pt):</label>
            <input
              type="number"
              min={20}
              max={300}
              step={1}
              value={brandStyle.fontSize}
              onChange={(e) =>
                setBrandStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
              }
              style={{ width: '100%', marginBottom: 16 }}
            />
          </div>

          <div className="Destacado-Edit-Box">
            <label>Descripción:</label>
            <textarea
              rows={3}
              value={description}
              readOnly
              style={{ width: '100%', marginBottom: 8, opacity: 0.7, cursor: 'not-allowed' }}
            />
            <label>Tamaño (pt):</label>
            <input
              type="number"
              min={12}
              max={200}
              step={1}
              value={descStyle.fontSize}
              onChange={(e) =>
                setDescStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
              }
              style={{ width: '100%', marginBottom: 16 }}
            />
          </div>

          <div className="Destacado-Edit-Box">
            <label>Precio:</label>
            <input
              type="text"
              value={price}
              readOnly
              style={{ width: '100%', marginBottom: 8, opacity: 0.7, cursor: 'not-allowed' }}
            />
            <label>Tamaño (pt):</label>
            <input
              type="number"
              min={20}
              max={300}
              step={1}
              value={priceStyle.fontSize}
              onChange={(e) =>
                setPriceStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
              }
              style={{ width: '100%', marginBottom: 16 }}
            />

            {/* ✔ Controles tildables SIEMPRE habilitados (mutuamente excluyentes) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <label>
                <input
                  type="checkbox"
                  checked={includeCU}
                  onChange={(e) => {
                    const v = e.target.checked
                    setIncludeCU(v)
                    if (v) setIncludeKG(false)
                  }}
                />{' '}
                c/u
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={includeKG}
                  onChange={(e) => {
                    const v = e.target.checked
                    setIncludeKG(v)
                    if (v) setIncludeCU(false)
                  }}
                />{' '}
                KG
              </label>
            </div>
            <small style={{ display: 'block', opacity: 0.7 }}>
              Elegí libremente si el precio es por unidad (c/u) o por kilo (KG).
            </small>
          </div>

          {/* Controles de la leyenda — EDITABLE */}
          {legend && (
            <div className="Destacado-Edit-Box">
              <label>Reglas (no editable):</label>
              <textarea
                rows={3}
                value={legend}
                readOnly
                placeholder="Escribí la leyenda de la promo/oferta…"
                style={{ width: '100%', marginBottom: 8, opacity: 0.7, cursor: 'not-allowed' }}
              />
              <label>Tamaño leyenda (pt):</label>
              <input
                type="number"
                min={10}
                max={60}
                step={1}
                value={legendStyle.fontSize}
                onChange={(e) =>
                  setLegendStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
                }
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setLegend(buildLegend() ?? '')}
                  style={{
                    background: '#e2e8f0',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 4,
                    cursor: 'pointer'
                  }}
                  title="Regenerar automáticamente desde los datos del artículo"
                >
                  Regenerar auto
                </button>
                <button
                  type="button"
                  onClick={() => setLegend('')}
                  style={{
                    background: '#ffdddd',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 4,
                    cursor: 'pointer'
                  }}
                  title="Ocultar leyenda"
                >
                  Ocultar
                </button>
              </div>
              <small style={{ opacity: 0.7, display: 'block', marginTop: 6 }}>
                Se muestra si hay PROMO u OFERTA, pero podés editarla libremente.
              </small>
            </div>
          )}

          {tipoAccion === 'PQUIEBRE' && quiebres.length > 0 && (
            <div className="Destacado-Edit-Box">
              <label>Tamaño lista quiebres (pt):</label>
              <input
                type="number"
                min={16}
                max={70}
                step={1}
                value={quiebresStyle.fontSize}
                onChange={(e) =>
                  setQuiebresStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
                }
                style={{ width: '100%', marginBottom: 8 }}
              />
              <small style={{ display: 'block', opacity: 0.7 }}>
                Arrastrá el cuadro de quiebres para posicionarlo donde quieras.
              </small>
            </div>
          )}

          <div className="Destacado-Edit-Box">
            <label>Imagen extra (PNG/JPG):</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ width: '100%', marginBottom: 8 }}
            />
            {extraImage && (
              <>
                <button
                  type="button"
                  onClick={() => setExtraImage(null)}
                  style={{
                    background: '#ff4444',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 14,
                    marginBottom: 8
                  }}
                >
                  Quitar imagen
                </button>
                <button
                  type="button"
                  onClick={() => setExtraImage((img) => ({ ...img, selected: !img.selected }))}
                  style={{
                    background: '#444',
                    color: '#fff',
                    border: 'none',
                    padding: '6px 10px',
                    borderRadius: 4,
                    cursor: 'pointer',
                    fontSize: 14,
                    marginLeft: 8
                  }}
                >
                  {extraImage.selected ? 'Ocultar borde' : 'Mostrar borde'}
                </button>
              </>
            )}
            <small style={{ display: 'block', opacity: 0.7 }}>
              Arrastrá y redimensioná desde las esquinas. Puede salir del fondo.
            </small>
          </div>

          <button
            onClick={handlePrint}
            className="Destacado-Print-Btn"
            style={{ marginTop: 16, display: 'none' }}
            disabled
          >
            Imprimir
          </button>
        </div>
      </div>
    </>
  )
}

export default MediaDestacado
