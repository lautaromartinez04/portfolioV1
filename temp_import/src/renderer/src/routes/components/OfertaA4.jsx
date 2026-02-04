import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Draggable from 'react-draggable'
import { Rnd } from 'react-rnd'
import '../../styles/ofertasA4.css'
import bgA4 from '../../media/OfertaA4.jpg'
import { BackButton } from './BackButton'

// helpers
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

export default function OfertaA4() {
  const { state } = useLocation()
  const item = state?.item || state || {}

  const tipoAccion = String(item?.tipoaccion || '')
    .toUpperCase()
    .trim()

  // campos base robustos
  const marca =
    (item?.marca ?? '').toString().trim() || (item?.oferta?.marca ?? '') || 'Marca predeterminada'
  const descripcion =
    (item?.descripcion ?? '').toString().trim() ||
    (item?.oferta?.descripcion ?? '') ||
    'Descripción predeterminada'
  const precioNormal = Number(item?.precio ?? item?.oferta?.precio ?? 0)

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

  // precio unitario promo calculado (si promo_precio no sirve)
  const promoUnit = (() => {
    if (promoPrecioRaw && Math.abs(promoPrecioRaw - precioNormal) > 0.009)
      return round2(promoPrecioRaw)
    if (promoMultiplicador && precioNormal) return round2(precioNormal * promoMultiplicador)
    return round2(precioNormal)
  })()

  // QUIEBRES (PQUIEBRE)
  const derivedQuiebres = item?.quiebres || []

  // precio grande inicial
  const initialPriceStr = (() => {
    if (tipoAccion === 'PROMO') return String(promoUnit)
    if (tipoAccion === 'OFERTA') return String(ofertaPrecio || precioNormal)
    if (tipoAccion === 'PQUIEBRE' && derivedQuiebres.length > 0) {
      // Usar el precio del último quiebre (el más bajo)
      return String(derivedQuiebres[derivedQuiebres.length - 1].precio)
    }
    return precioNormal ? String(precioNormal) : ''
  })()

  // estados editables
  const [brand, setBrand] = useState(marca)
  const [description, setDescription] = useState(descripcion)
  const [price, setPrice] = useState(initialPriceStr)

  // Agregar estado para quiebres
  const [quiebres, setQuiebres] = useState(derivedQuiebres)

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

  // ✔ Estados de "c/u" y "KG" SIEMPRE seleccionables (sin disabled)
  const [includeCU, setIncludeCU] = useState(!!item.includeCU)
  const [includeKG, setIncludeKG] = useState(!!item.includeKG)

  const [brandStyle, setBrandStyle] = useState({ fontSize: 120, fontWeight: 'bold' })
  const [descStyle, setDescStyle] = useState({ fontSize: 50, fontWeight: 'normal' })
  const [priceStyle, setPriceStyle] = useState({ fontSize: 130, fontWeight: 'bold' })

  const [brandPos, setBrandPos] = useState({ x: 50, y: 200 })
  const [descPos, setDescPos] = useState({ x: 50, y: 300 })
  const [pricePos, setPricePos] = useState({ x: 120, y: 400 })

  // leyenda (solo si el usuario quiere agregar texto extra, por defecto vacío en estos casos nuevos)
  const buildLegend = () => {
    // Ya no generamos leyenda automática larga para PROMO/OFERTA/PQUIEBRE
    // porque ahora usamos el cuadro de detalles.
    return null
  }
  const [legend, setLegend] = useState(buildLegend())
  const [legendStyle, setLegendStyle] = useState({ fontSize: 28, fontWeight: '700' })
  const [legendPos, setLegendPos] = useState({ x: 50, y: 360 })

  // Quiebres (PQUIEBRE)
  const [quiebresStyle, setQuiebresStyle] = useState({ fontSize: 32, fontWeight: 'bold' })
  const [quiebresPos, setQuiebresPos] = useState({ x: 50, y: 500 })

  const [showGuide, setShowGuide] = useState(false)
  const [containerWidth, setContainerWidth] = useState(0)

  const containerRef = useRef(null)
  const brandRef = useRef(null)
  const descRef = useRef(null)
  const priceRef = useRef(null)
  const legendRef = useRef(null)
  const quiebresRef = useRef(null)

  // Imagen extra
  const [extraImage, setExtraImage] = useState(null)
  const extraImgTagRef = useRef(null)

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.getBoundingClientRect().width)
    }
  }, [])

  // si cambiara el item (volver/refresh)
  useEffect(() => {
    setBrand(marca)
    setDescription(descripcion)
    setPrice(initialPriceStr)
    setLegend(buildLegend())
    setQuiebres(derivedQuiebres)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(item)])

  const handlePrint = () => window.print()

  const formatPrice = () => {
    if (!price) return null
    const raw = String(price).replace(',', '.')
    const num = parseFloat(raw)
    if (isNaN(num)) return `$${price}`

    const [intPart, decPart] = num.toFixed(2).split('.')
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

    // ✔ Sufijo según estado tildado (sin forzar por tipo de acción)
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

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const src = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () =>
      setExtraImage({
        src,
        x: 300,
        y: 200,
        width: img.width * 0.4,
        height: img.height * 0.4,
        selected: true
      })
    img.src = src
    e.target.value = ''
  }

  const cornerHandle = {
    width: '10px',
    height: '10px',
    background: '#000',
    border: '2px solid #fff',
    borderRadius: '50%',
    boxSizing: 'border-box'
  }

  const internalCSS = `
    @media print {
      .OfertaA4-controls { display: none !important; }
      .no-print-border { border: none !important; outline: none !important; box-shadow: none !important; }
      .OfertaA4-backButton { display: none !important; }
    }
    .OfertaA4-controls { overflow-y: auto; }
    .OfertaA4-page { overflow: visible !important; }
    .OfertaA4-previewWrapper { overflow: visible !important; }
  `

  return (
    <>
      <style>{internalCSS}</style>

      <div className="OfertaA4-backButton">
        <BackButton lugar="-1" />
      </div>

      <div style={{ display: 'flex', height: '100vh' }}>
        {/* PREVIEW */}
        <div
          className="OfertaA4-previewWrapper"
          style={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'visible'
          }}
        >
          <div
            className="OfertaA4-page"
            ref={containerRef}
            style={{ position: 'relative', overflow: 'visible' }}
          >
            <img src={bgA4} alt="Fondo A4" className="OfertaA4-bg" />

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
              handle=".OfertaA4-handle-brand"
              defaultPosition={brandPos}
              onDrag={brandHandlers.onDrag}
              onStop={brandHandlers.onStop}
            >
              <div
                ref={brandRef}
                className="OfertaA4-handle-brand OfertaA4-text-brand"
                style={{ fontSize: `${brandStyle.fontSize}pt`, fontWeight: brandStyle.fontWeight }}
              >
                {brand}
              </div>
            </Draggable>

            {/* Descripción */}
            <Draggable
              handle=".OfertaA4-handle-desc"
              defaultPosition={descPos}
              onDrag={descHandlers.onDrag}
              onStop={descHandlers.onStop}
            >
              <div
                ref={descRef}
                className="OfertaA4-handle-desc OfertaA4-text-description"
                style={{ fontSize: `${descStyle.fontSize}pt`, fontWeight: descStyle.fontWeight }}
              >
                {description}
              </div>
            </Draggable>

            {/* Leyenda (EDITABLE en canvas) */}
            {legend && (
              <Draggable
                handle=".OfertaA4-handle-legend"
                defaultPosition={legendPos}
                onDrag={legendHandlers.onDrag}
                onStop={legendHandlers.onStop}
              >
                <div
                  ref={legendRef}
                  className="OfertaA4-handle-legend oferta__promo-legend"
                  style={{
                    fontSize: `${legendStyle.fontSize}pt`,
                    fontWeight: legendStyle.fontWeight,
                    display: 'inline-block',
                    width: '90%',
                    textAlign: 'center'
                  }}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => setLegend(e.currentTarget.textContent ?? '')}
                  onBlur={(e) => setLegend((e.currentTarget.textContent ?? '').trim())}
                  title="Doble clic para editar; arrastrá para mover"
                >
                  {legend}
                </div>
              </Draggable>
            )}

            {/* Precio grande */}
            <Draggable
              handle=".OfertaA4-handle-price"
              defaultPosition={pricePos}
              onDrag={priceHandlers.onDrag}
              onStop={priceHandlers.onStop}
            >
              <div
                ref={priceRef}
                className="OfertaA4-handle-price OfertaA4-text-price"
                style={{ fontSize: `${priceStyle.fontSize}pt`, fontWeight: priceStyle.fontWeight }}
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

            {/* Precio góndola bajo el precio grande en PROMO/OFERTA */}
            {['PROMO', 'OFERTA'].includes(tipoAccion) && precioNormal > 0 && <></>}

            {/* Cuadro de Detalles (PQUIEBRE, PROMO, OFERTA) - Lista drageable */}
            {detailsList.length > 0 && (
              <Draggable
                handle=".OfertaA4-handle-quiebres"
                defaultPosition={quiebresPos}
                onDrag={quiebresHandlers.onDrag}
                onStop={quiebresHandlers.onStop}
              >
                <div
                  ref={quiebresRef}
                  className="OfertaA4-handle-quiebres"
                  style={{
                    position: 'absolute',
                    cursor: 'move',
                    textAlign: 'center',
                    fontSize: `${quiebresStyle.fontSize}pt`,
                    fontWeight: quiebresStyle.fontWeight,
                    background: 'rgba(255, 255, 255, 0.95)',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '2px solid #333',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                  }}
                >
                  {/*<div style={{ marginBottom: '2px', fontSize: '1.1em', fontWeight: 'bold', color: '#333', textAlign: 'center' }}>Llevando:</div>*/}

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

            {/* Imagen extra */}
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
                resizeHandleStyles={{
                  topLeft: cornerHandle,
                  topRight: cornerHandle,
                  bottomLeft: cornerHandle,
                  bottomRight: cornerHandle
                }}
                style={{
                  outline: extraImage.selected ? '2px dashed #0af' : 'none',
                  boxSizing: 'border-box',
                  background: 'transparent',
                  cursor: extraImage.selected ? 'move' : 'default'
                }}
                onMouseDown={() => setExtraImage((img) => ({ ...img, selected: true }))}
                enableResizing
              >
                <img
                  ref={extraImgTagRef}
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
          className="OfertaA4-controls"
          style={{
            width: 320,
            padding: 16,
            background: '#f7f7f7',
            boxShadow: 'inset 0 0 5px rgba(0,0,0,.1)'
          }}
        >
          <div className="OfertaA4-editBox">
            <label>Marca:</label>
            <input type="text" value={brand} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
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
            />
          </div>

          <div className="OfertaA4-editBox">
            <label>Descripción:</label>
            <textarea
              rows={3}
              value={description}
              readOnly
              style={{ opacity: 0.7, cursor: 'not-allowed' }}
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
            />
          </div>

          <div className="OfertaA4-editBox">
            <label>Precio:</label>
            {quiebres.map((q, idx) => (
              <input
                key={idx}
                type="text"
                value={q.precio}
                readOnly
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
            ))}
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
            />

            {/* ✔ Controles tildables SIEMPRE habilitados */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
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
            <small style={{ display: 'block', opacity: 0.7, marginTop: 6 }}>
              Elegí libremente si el precio es por unidad (c/u) o por kilo (KG).
            </small>
          </div>

          {legend && (
            <div className="OfertaA4-editBox">
              <label>Reglas (no editable):</label>
              <textarea
                rows={3}
                value={legend}
                readOnly
                placeholder="Escribí la leyenda de la promo/oferta…"
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
              <label>Tamaño leyenda (pt):</label>
              <input
                type="number"
                min={10}
                max={80}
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
              </div>
              <small style={{ opacity: 0.7 }}>
                Se muestra si hay PROMO u OFERTA, pero podés editarla libremente.
              </small>
            </div>
          )}

          {detailsList.length > 0 && (
            <div className="OfertaA4-editBox">
              <label>Tamaño tabla detalles (pt):</label>
              <input
                type="number"
                min={16}
                max={80}
                step={1}
                value={quiebresStyle.fontSize}
                onChange={(e) =>
                  setQuiebresStyle((s) => ({ ...s, fontSize: parseInt(e.target.value) || 0 }))
                }
              />
              <small style={{ display: 'block', opacity: 0.7, marginTop: 6 }}>
                Arrastrá el cuadro de detalles para posicionarlo donde quieras.
              </small>
            </div>
          )}

          <div className="OfertaA4-editBox">
            <label>Imagen extra (PNG/JPG):</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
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
                    marginTop: 8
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
            <small style={{ display: 'block', opacity: 0.7, marginTop: 6 }}>
              Arrastrá y redimensioná desde las esquinas. Puede salir del fondo.
            </small>
          </div>

          <button
            onClick={handlePrint}
            className="OfertaA4-printBtn"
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
