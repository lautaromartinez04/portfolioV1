// src/Routes/Puestos.jsx
import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { PuestosAPI } from "../api/puestos";
import { UnidadesAPI } from "../api/unidades";
import PuestoCreateModal from "../components/puestos/PuestoCreateModal";
import PuestoEditModal from "../components/puestos/PuestoEditModal";
import "../styles/Puestos.css";

const toast = Swal.mixin({
  toast: true,
  position: "bottom",
  timer: 2500,
  showConfirmButton: false,
  timerProgressBar: true,
});

export default function Puestos() {
  const [data, setData] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [q, setQ] = useState("");
  const [unidadId, setUnidadId] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const loadUnidades = async () => {
    try {
      const res = await UnidadesAPI.list();
      setUnidades(res || []);
    } catch {
      toast.fire({ icon: "error", title: "No se pudieron cargar unidades" });
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await PuestosAPI.list({
        unidad_id: unidadId || undefined,
        include_inactive: includeInactive,
      });
      setData(Array.isArray(res) ? res : res?.items || []);
    } catch {
      toast.fire({ icon: "error", title: "No se pudieron cargar puestos" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUnidades(); }, []);
  useEffect(() => { load(); }, [unidadId, includeInactive]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter((p) =>
      [p.nombre, p.descripcion, p.unidad?.nombre, String(p.id)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [q, data]);

  const onDelete = async (p) => {
    const res = await Swal.fire({
      title: "Eliminar puesto",
      html: `¿Seguro que querés eliminar <b>${p.nombre}</b>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!res.isConfirmed) return;
    try {
      await PuestosAPI.remove(p.id);
      setData((arr) => arr.filter((x) => x.id !== p.id));
      toast.fire({ icon: "success", title: "Puesto eliminado" });
    } catch {
      toast.fire({ icon: "error", title: "No se pudo eliminar" });
    }
  };

  const onCreated = (nuevo) => {
    setData((arr) => [nuevo, ...arr]);
  };

  const onUpdated = (upd) => {
    setData((arr) => arr.map((x) => (x.id === upd.id ? { ...x, ...upd } : x)));
  };

  return (
    <div className="puestos-page">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 m-0">Puestos</h2>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <i className="fa-solid fa-briefcase me-2" />
          Nuevo puesto
        </button>
      </div>

      <div className="card p-3">
        <div className="row g-2 mb-3">
          <div className="col-sm-6 col-md-4">
            <input
              className="form-control"
              placeholder="Buscar por nombre, unidad, descripción o ID…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="col-sm-6 col-md-4">
            <select
              className="form-select"
              value={unidadId}
              onChange={(e) => setUnidadId(e.target.value)}
            >
              <option value="">— Todas las unidades —</option>
              {unidades.map((u) => (
                <option key={u.id} value={u.id}>{u.nombre}</option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-4 d-flex align-items-center">
            <div className="form-check">
              <input
                id="incInact"
                type="checkbox"
                className="form-check-input"
                checked={includeInactive}
                onChange={(e) => setIncludeInactive(e.target.checked)}
              />
              <label htmlFor="incInact" className="form-check-label">Incluir inactivos</label>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-4 text-center text-muted">Cargando…</div>
        ) : filtered.length === 0 ? (
          <div className="py-4 text-center text-muted">Sin resultados</div>
        ) : (
          <div className="table-responsive puestos-table-wrap">
            <table className="table align-middle puestos-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Puesto</th>
                  <th>Unidad</th>
                  <th>Descripción</th>
                  <th style={{ width: 140 }}>Estado</th>
                  <th style={{ width: 140 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="text-muted">{p.id}</td>
                    <td className="fw-semibold">{p.nombre}</td>
                    <td>{p.unidad?.nombre ?? "-"}</td>
                    <td className="text-truncate" style={{ maxWidth: 360 }}>{p.descripcion || "-"}</td>
                    <td>
                      {p.activo ? (
                        <span className="badge text-bg-success">Activo</span>
                      ) : (
                        <span className="badge text-bg-secondary">Inactivo</span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          title="Editar"
                          onClick={() => setEditItem(p)}
                        >
                          <i className="fa-regular fa-pen-to-square" />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Eliminar"
                          onClick={() => onDelete(p)}
                        >
                          <i className="fa-regular fa-trash-can" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modales */}
      <PuestoCreateModal
        show={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={onCreated}
        unidades={unidades}
      />
      <PuestoEditModal
        show={!!editItem}
        onClose={() => setEditItem(null)}
        onUpdated={onUpdated}
        unidades={unidades}
        puesto={editItem}
      />
    </div>
  );
}
