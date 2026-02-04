import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { UnidadesAPI } from "../api/unidades";
import UnidadCard from "../components/unidades/UnidadCard";
import UnidadCreateModal from "../components/unidades/UnidadCreateModal";
import UnidadEditModal from "../components/unidades/UnidadEditModal";
import "../styles/Unidades.css";

const toast = Swal.mixin({
  toast: true,
  position: "bottom",
  timer: 2500,
  showConfirmButton: false,
  timerProgressBar: true,
});

export default function Unidades() {
  const [unidades, setUnidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editUnidad, setEditUnidad] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await UnidadesAPI.list();
      setUnidades(Array.isArray(res) ? res : res?.items || []);
    } catch {
      toast.fire({ icon: "error", title: "No se pudieron cargar unidades" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreated = (u) => setUnidades((arr) => [u, ...arr]);
  const onUpdated = (u) =>
    setUnidades((arr) => arr.map((x) => (x.id === u.id ? { ...x, ...u } : x)));
  const onDeleted = async (u) => {
    const res = await Swal.fire({
      title: "Eliminar unidad",
      html: `¿Seguro que querés eliminar <b>${u.nombre}</b>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!res.isConfirmed) return;
    try {
      await UnidadesAPI.remove(u.id);
      setUnidades((arr) => arr.filter((x) => x.id !== u.id));
      toast.fire({ icon: "success", title: "Unidad eliminada" });
    } catch {
      toast.fire({ icon: "error", title: "No se pudo eliminar" });
    }
  };

  const onPuestoCreated = (unidadId, nuevoPuesto) =>
    setUnidades((arr) =>
      arr.map((u) =>
        u.id === unidadId
          ? { ...u, puestos: [nuevoPuesto, ...(u.puestos || [])] }
          : u
      )
    );

  const onPuestoUpdated = (unidadId, puestoUpd) =>
    setUnidades((arr) =>
      arr.map((u) =>
        u.id === unidadId
          ? {
              ...u,
              puestos: (u.puestos || []).map((p) =>
                p.id === puestoUpd.id ? { ...p, ...puestoUpd } : p
              ),
            }
          : u
      )
    );

  const onPuestoDeleted = (unidadId, puestoId) =>
    setUnidades((arr) =>
      arr.map((u) =>
        u.id === unidadId
          ? { ...u, puestos: (u.puestos || []).filter((p) => p.id !== puestoId) }
          : u
      )
    );

  return (
    <div className="unidades-page">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 m-0"></h2>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <i className="fa-solid fa-plus me-2" />
          Nueva unidad
        </button>
      </div>

      {loading ? (
        <div className="card p-4 text-center text-muted">Cargando…</div>
      ) : unidades.length === 0 ? (
        <div className="card p-4 text-center text-muted">No hay unidades</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {unidades.map((u) => (
            <UnidadCard
              key={u.id}
              unidad={u}
              onEdit={() => setEditUnidad(u)}
              onDelete={() => onDeleted(u)}
              onPuestoCreated={onPuestoCreated}
              onPuestoUpdated={onPuestoUpdated}
              onPuestoDeleted={onPuestoDeleted}
              defaultCollapsed={true}   // 👈 todas arrancan cerradas
            />
          ))}
        </div>
      )}

      <UnidadCreateModal
        show={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={onCreated}
      />
      <UnidadEditModal
        show={!!editUnidad}
        onClose={() => setEditUnidad(null)}
        unidad={editUnidad}
        onUpdated={onUpdated}
      />
    </div>
  );
}
