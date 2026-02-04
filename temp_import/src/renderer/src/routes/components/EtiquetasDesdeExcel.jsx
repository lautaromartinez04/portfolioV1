import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackButton } from './BackButton'

export default function EtiquetasDesdeExcel() {
  const navigate = useNavigate()

  const [datos, setDatos] = useState([
    { marca: '', descripcion: '', precio: '', preciosinimp: '', cbarra: '' }
  ])

  const agregarFila = () => {
    setDatos([...datos, { marca: '', descripcion: '', precio: '', preciosinimp: '', cbarra: '' }])
  }

  const actualizarCampo = (index, campo, valor) => {
    const nuevosDatos = [...datos]
    nuevosDatos[index][campo] = valor
    setDatos(nuevosDatos)
  }

  const generarEtiquetas = () => {
    // Filtra filas vacías
    const datosFiltrados = datos.filter((d) => d.descripcion && d.precio)
    navigate('/etiquetas', { state: { datos: datosFiltrados } })
  }

  const eliminarFila = (index) => {
    setDatos((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="container py-4">
      <BackButton lugar="/CambioDePrecios" />
      <h2 className="mb-3 text-center EtiquetasTitulo">Cargar etiquetas manualmente</h2>

      <table className="table table-bordered table-striped align-middle text-center">
        <thead>
          <tr>
            <th>Marca</th>
            <th>Descripción</th>
            <th>Precio</th>
            <th>Precio sin imp.</th>
            <th>Cód. de barras</th>
          </tr>
        </thead>
        <tbody>
          {datos.map((fila, i) => (
            <tr key={i}>
              {['marca', 'descripcion', 'precio', 'preciosinimp', 'cbarra'].map((campo) => (
                <td key={campo}>
                  <input
                    type={campo.includes('precio') ? 'number' : 'text'}
                    className="form-control"
                    value={fila[campo]}
                    onChange={(e) => actualizarCampo(i, campo, e.target.value)}
                  />
                </td>
              ))}
              <td>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => eliminarFila(i)}
                  title="Eliminar fila"
                >
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="d-flex gap-2 w-100 justify-content-between">
        <button className="btn EtiquetasBtn fw-bold" onClick={agregarFila}>
          <i className="fa-solid fa-plus mr-2"></i>
          Agregar fila
        </button>
        <button className="btn EtiquetasBtn fw-bold" onClick={generarEtiquetas}>
          <i className="fa-solid fa-tags mr-2"></i>
          Generar etiquetas
        </button>
      </div>
    </div>
  )
}
