import React, { useEffect, useMemo, useState } from "react";
import "../../styles/PostulacionesFilters.css";

/**
 * Props:
 * - unidades: [{ id, nombre, activo, puestos: [{id, nombre, descripcion, activo, unidad_id}] }]
 * - value: { q, estado, unidadId, puestoId }
 * - onChange(nextValue)
 * - estados: string[]
 */
export default function PostulacionesFilters({ unidades = [], value, onChange, estados = [] }) {
  const [local, setLocal] = useState(value);

  // sincronizar con cambios externos (normalizando estado)
  useEffect(() => {
    setLocal({
      ...value,
      estado: String(value?.estado || "").toLowerCase(),
    });
  }, [value]);

  const onField = (name, val) => {
    const next = { ...local, [name]: val };
    if (name === "unidadId") next.puestoId = ""; // reset dependiente
    setLocal(next);
    onChange?.(next);
  };

  // opciones de unidades
  const unidadOptions = useMemo(() => {
    return [{ id: "", nombre: "— Todas las unidades —" }, ...unidades];
  }, [unidades]);

  // puestos correspondientes a la unidad elegida
  const puestosDeUnidad = useMemo(() => {
    if (!local.unidadId) return [];
    const uid = String(local.unidadId);
    const u = unidades.find(x => String(x.id) === uid);
    const list = u?.puestos || [];
    return list.filter(p => p && p.activo && p.nombre);
  }, [local.unidadId, unidades]);

  const puestoOptions = useMemo(() => {
    if (!local.unidadId) return [{ id: "", nombre: "Elegí una unidad" }];
    return [{ id: "", nombre: "— Puestos de la unidad —" }, ...puestosDeUnidad];
  }, [puestosDeUnidad, local.unidadId]);

  return (
    <div className="post-filters card p-3">
      <div className="row g-2 align-items-end">
        <div className="col-lg-3">
          <label className="form-label">Buscar</label>
          <input
            className="form-control"
            placeholder="Nombre, correo o teléfono…"
            value={local.q}
            onChange={(e) => onField("q", e.target.value)}
          />
        </div>

        <div className="col-lg-3">
          <label className="form-label">Estado</label>
          <select
            className="form-select"
            value={local.estado ?? ""}
            onChange={(e) => onField("estado", e.target.value.toLowerCase())}
          >
            <option value="">— Todos los estados —</option>
            {estados.map((s) => {
              const val = String(s).toLowerCase();
              return (
                <option key={val} value={val}>
                  {s}
                </option>
              );
            })}
          </select>
        </div>

        <div className="col-lg-3">
          <label className="form-label">Unidad</label>
          <select
            className="form-select"
            value={local.unidadId}
            onChange={(e) => onField("unidadId", e.target.value)}
          >
            {unidadOptions.map(u => (
              <option key={u.id} value={u.id}>
                {u.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="col-lg-3">
          <label className="form-label">Puesto</label>
          <select
            className="form-select"
            value={local.puestoId}
            onChange={(e) => onField("puestoId", e.target.value)}
            disabled={!local.unidadId}
          >
            {puestoOptions.map(p => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
