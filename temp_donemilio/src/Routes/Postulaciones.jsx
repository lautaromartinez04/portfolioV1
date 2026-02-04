// src/Routes/Postulaciones.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { PostulacionesAPI } from "../api/postulaciones";
import { UnidadesAPI } from "../api/unidades";
import { PuestosAPI } from "../api/puestos"; // usado por PostulacionesFilters si lo mantenés
import { UsuariosAPI } from "../api/usuarios";
import PostulacionesFilters from "../components/postulaciones/PostulacionesFilters";
import PostulacionCard from "../components/postulaciones/PostulacionCard";
// import PostulacionDetailModal from "../components/postulaciones/PostulacionDetailModal"; // ❌ ya no lo usamos
import DecidirEstadoModal from "../components/postulaciones/DecidirEstadoModal";
import "../styles/Postulaciones.css";

const toast = Swal.mixin({
  toast: true,
  position: "bottom",
  timer: 2500,
  showConfirmButton: false,
  timerProgressBar: true,
});

// estados reales del backend (lowercase)
const ESTADOS = ["nueva", "destacada", "posible", "descartada"];

export default function Postulaciones() {
  const navigate = useNavigate();

  // catálogos
  const [unidades, setUnidades] = useState([]); // con puestos anidados
  const [usuarios, setUsuarios] = useState([]); // para "Decidido por"

  // filtros
  const [filters, setFilters] = useState({ q: "", estado: "", unidadId: "", puestoId: "" });

  // datos
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // paginado (limit/offset)
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const [total, setTotal] = useState(0);

  // modales
  // const [detailItem, setDetailItem] = useState(null); // ❌ ya no
  const [decidirItem, setDecidirItem] = useState(null);

  // Carga de catálogos: Unidades (con puestos) y Usuarios
  useEffect(() => {
    (async () => {
      try {
        const resU = await UnidadesAPI.list({ include_inactive: false });
        const arrU = Array.isArray(resU) ? resU : resU?.items || [];
        setUnidades(arrU);
      } catch {
        setUnidades([]);
      }

      try {
        const resUsers = await UsuariosAPI.list();
        const arrUsers = Array.isArray(resUsers) ? resUsers : resUsers?.items || [];
        setUsuarios(arrUsers);
      } catch {
        setUsuarios([]);
      }
    })();
  }, []);

  // Maps para resolver nombres en la Card
  const unidadById = useMemo(
    () => new Map(unidades.map((u) => [u.id, u])),
    [unidades]
  );

  const puestoById = useMemo(() => {
    const m = new Map();
    unidades.forEach((u) => (u.puestos || []).forEach((p) => m.set(p.id, p)));
    return m;
  }, [unidades]);

  const userById = useMemo(
    () => new Map(usuarios.map((u) => [u.id, u])),
    [usuarios]
  );

  // (Solo si seguís usando puestos por fetch separado en los filtros)
  const fetchPuestos = async (unidadId) =>
    unidadId ? (await PuestosAPI.list({ unidad_id: unidadId })) : [];

  // Carga de postulaciones
  const load = async () => {
    setLoading(true);
    try {
      const res = await PostulacionesAPI.list({
        q: filters.q || undefined,
        estado: filters.estado || undefined, // backend espera lowercase
        unidad_id: filters.unidadId || undefined,
        puesto_id: filters.puestoId || undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize,
      });

      if (Array.isArray(res)) {
        setItems(res);
        setTotal(res.length);
      } else {
        setItems(res.items || []);
        setTotal(res.total ?? (res.items?.length || 0));
      }
    } catch {
      toast.fire({ icon: "error", title: "No se pudieron cargar postulaciones" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filters]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const onDelete = async (p) => {
    const res = await Swal.fire({
      title: "Eliminar postulación",
      html: `¿Seguro que querés eliminar la postulación de <b>${p.nombre} ${p.apellido || ""}</b>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
    });
    if (!res.isConfirmed) return;
    try {
      await PostulacionesAPI.remove(p.id);
      setItems((arr) => arr.filter((x) => x.id !== p.id));
      setTotal((t) => Math.max(0, t - 1));
      toast.fire({ icon: "success", title: "Postulación eliminada" });
    } catch {
      toast.fire({ icon: "error", title: "No se pudo eliminar" });
    }
  };

  // 👉 ahora ver detalle navega a la página /postulaciones/:id
  const openDetail = (p) => {
    navigate(`/postulaciones/${p.id}`);
  };

  const onDecidido = (upd) => {
    setItems((arr) => arr.map((x) => (x.id === upd.id ? { ...x, ...upd } : x)));
  };

  // valores para la isla de filtros (display capitalizado)
  const estadosDisplay = ESTADOS.map((s) => s[0].toUpperCase() + s.slice(1));

  return (
    <div className="post-page">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 m-0">Postulaciones</h2>
      </div>

      {/* Isla de filtros */}
      <PostulacionesFilters
        unidades={unidades}
        fetchPuestos={fetchPuestos} // si después dejas de usarlo, lo quitamos
        value={filters}
        onChange={(v) => setFilters(v)}
        estados={estadosDisplay}
      />

      {/* Grilla */}
      <div className="post-grid mt-3">
        {loading ? (
          <div className="text-center text-muted py-4">Cargando…</div>
        ) : items.length === 0 ? (
          <div className="text-center text-muted py-4">Sin resultados</div>
        ) : (
          items.map((p) => (
            <PostulacionCard
              key={p.id}
              item={p}
              onDecidir={setDecidirItem}
              onView={openDetail}          // 👈 ahora navega
              onDelete={onDelete}
              unidadById={unidadById}
              puestoById={puestoById}
              userById={userById}
            />
          ))
        )}
      </div>

      {/* Paginado */}
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">
          Página {page} de {totalPages} — {total} resultados
        </div>
        <div className="btn-group">
          <button
            className="btn btn-light"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <i className="fa-solid fa-angle-left" />
          </button>
          <button
            className="btn btn-light"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <i className="fa-solid fa-angle-right" />
          </button>
        </div>
      </div>

      {/* Modales */}
      {/* <PostulacionDetailModal item={detailItem} onClose={() => setDetailItem(null)} /> */} {/* ❌ fuera */}
      <DecidirEstadoModal
        show={!!decidirItem}
        item={decidirItem}
        onClose={() => setDecidirItem(null)}
        onDecidido={onDecidido}
      />
    </div>
  );
}
