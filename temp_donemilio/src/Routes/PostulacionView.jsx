// src/Routes/PostulacionView.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PostulacionesAPI } from "../api/postulaciones";
import { UnidadesAPI } from "../api/unidades";
import DecidirEstadoModal from "../components/postulaciones/DecidirEstadoModal";

// helpers simples
const fmt = (v) => (v ?? v === 0 ? String(v) : "-");
const fdt = (s) => (s ? new Date(s).toLocaleString("es-AR") : "-");
const fdate = (s) => (s ? new Date(s).toLocaleDateString("es-AR") : "-");
const fbool = (v) => (v === true ? "Sí" : v === false ? "No" : "-");

export default function PostulacionView() {
  const { id } = useParams();

  // datos de la postulación
  const [postulacion, setPostulacion] = useState(null);

  // catálogos
  const [unidades, setUnidades] = useState([]);

  // nombres resueltos (fallback si backend no trae .unidad/.puesto)
  const [unidadNombre, setUnidadNombre] = useState("-");
  const [puestoNombre, setPuestoNombre] = useState("-");

  // cv
  const [blob, setBlob] = useState(null);
  const [cvUrl, setCvUrl] = useState(null);

  // ui
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  // modal decidir
  const [decidirItem, setDecidirItem] = useState(null);

  // Cargar catálogos (unidades con puestos)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const resU = await UnidadesAPI.list({ include_inactive: false });
        if (!mounted) return;
        const arrU = Array.isArray(resU) ? resU : resU?.items || [];
        setUnidades(arrU);
      } catch {
        if (!mounted) return;
        setUnidades([]);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Maps para resolver nombres
  const unidadById = useMemo(
    () => new Map(unidades.map((u) => [String(u.id), u])),
    [unidades]
  );
  const puestoById = useMemo(() => {
    const m = new Map();
    unidades.forEach((u) => (u.puestos || []).forEach((p) => m.set(String(p.id), p)));
    return m;
  }, [unidades]);

  // Cargar datos + CV (blob autenticado)
  useEffect(() => {
    let mounted = true;
    let revoke = null;

    (async () => {
      try {
        setLoading(true);
        setErr("");
        setMsg("");
        setPostulacion(null);
        setBlob(null);
        setCvUrl(null);
        setUnidadNombre("-");
        setPuestoNombre("-");

        // 1) datos del postulante
        const p = await PostulacionesAPI.get(id);
        if (!mounted) return;
        setPostulacion(p);

        // 2) CV como blob autenticado
        const b = await PostulacionesAPI.cvInlineBlob(id);
        if (!mounted) return;
        setBlob(b);
        const url = URL.createObjectURL(b);
        setCvUrl(url);
        revoke = () => URL.revokeObjectURL(url);
      } catch (e) {
        console.error("PostulacionView error:", e);
        if (!mounted) return;
        setErr(e?.payload?.detail || e?.message || "No se pudo cargar la información");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      if (revoke) revoke();
    };
  }, [id]);

  // Resolver nombres de unidad y puesto
  useEffect(() => {
    if (!postulacion) return;

    const unidadId = postulacion?.unidad?.id ?? postulacion?.unidad_id ?? null;
    const puestoId = postulacion?.puesto?.id ?? postulacion?.puesto_id ?? null;

    const uName = postulacion?.unidad?.nombre || null;
    const pName = postulacion?.puesto?.nombre || null;

    if (uName) setUnidadNombre(uName);
    if (pName) setPuestoNombre(pName);

    if (!uName && unidadId) {
      const u = unidadById.get(String(unidadId));
      if (u?.nombre) setUnidadNombre(u.nombre);
    }
    if (!pName && puestoId) {
      const p = puestoById.get(String(puestoId));
      if (p?.nombre) setPuestoNombre(p.nombre);
    }

    if (!uName && !unidadById.get(String(unidadId)) && unidadId) {
      setUnidadNombre(`#${unidadId}`);
    }
    if (!pName && !puestoById.get(String(puestoId)) && puestoId) {
      setPuestoNombre(`#${puestoId}`);
    }
  }, [postulacion, unidadById, puestoById]);

  const abrirNuevaPestana = () => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    window.open(u, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  };

  // callback cuando el modal confirma la decisión
  const onDecidido = (updated) => {
    if (!updated) return;
    setPostulacion((prev) => ({ ...(prev || {}), ...updated }));
    setMsg("Decisión guardada correctamente");
  };

  return (
    <div className="container py-3">
      {/* Header superior */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="m-0">Previsualización de CV</h4>
        <Link to="/postulaciones" className="btn btn-outline-primary">Volver</Link>
      </div>

      {loading && <div className="text-muted">Cargando…</div>}
      {!loading && err && <div className="alert alert-warning">{err}</div>}
      {!loading && msg && <div className="alert alert-success">{msg}</div>}

      {/* Isla 1: datos + acciones */}
      {!loading && !err && (
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <div className="fw-bold fs-5">
                  {fmt(postulacion?.nombre)} {fmt(postulacion?.apellido)}
                </div>
                <div className="text-muted small">
                  {fmt(postulacion?.correo)} • {fmt(postulacion?.telefono)}
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" onClick={abrirNuevaPestana} disabled={!blob}>
                  Abrir en nueva pestaña
                </button>
                <a
                  className={`btn btn-outline-secondary ${!cvUrl ? "disabled" : ""}`}
                  href={cvUrl || "#"}
                  download={`cv_${postulacion?.apellido || id}.pdf`}
                  onClick={(e) => { if (!cvUrl) e.preventDefault(); }}
                >
                  Descargar
                </a>
                {/* Reemplazo del botón Imprimir → Decidir (abre modal) */}
                <button
                  className="btn btn-outline-dark"
                  onClick={() => setDecidirItem(postulacion)}
                  disabled={!postulacion}
                >
                  Decidir
                </button>
              </div>
            </div>

            <hr />

            {/* Datos breves */}
            <div className="container row g-1">
              <div className="col-12 col-md-6"><strong>Unidad:</strong> {unidadNombre}</div>
              <div className="col-12 col-md-6"><strong>Puesto:</strong> {puestoNombre}</div>
            </div>

            <hr />

            {/* Datos del postulante (NUEVOS + nota) */}
            <div className="container row g-2">
              <div className="col-12"><strong>Nota:</strong> {fmt(postulacion?.nota)}</div>

              <div className="col-12 col-md-6"><strong>DNI:</strong> {fmt(postulacion?.dni)}</div>
              <div className="col-12 col-md-6"><strong>Fecha de nacimiento:</strong> {fdate(postulacion?.fecha_nacimiento)}</div>

              <div className="col-12 col-md-6"><strong>Estado civil:</strong> {fmt(postulacion?.estado_civil)}</div>
              <div className="col-12 col-md-6"><strong>Hijos:</strong> {fbool(postulacion?.hijos)}</div>

              <div className="col-12 col-md-6"><strong>Domicilio:</strong> {fmt(postulacion?.domicilio_residencia)}</div>
              <div className="col-12 col-md-6"><strong>Localidad:</strong> {fmt(postulacion?.localidad)}</div>

              <div className="col-12 col-md-6 text-muted small"><strong>Postulado:</strong> {fdt(postulacion?.created_at)}</div>
            </div>

            <hr />

            {/* Fechas y decisión actual */}
            <div className="container row g-1">
              <div className="col-12 col-md-6">
                <strong>Estado actual:</strong>{" "}
                <span
                  className={`rounded text-white fw-semibold px-2 ${
                    postulacion?.estado === "Destacada"
                      ? "bg-success"
                      : postulacion?.estado === "Posible"
                        ? "bg-warning text-dark"
                        : postulacion?.estado === "Descartada"
                          ? "bg-danger"
                          : postulacion?.estado === "Nueva"
                            ? "bg-info text-dark"
                            : "bg-secondary"
                  }`}
                >
                  {fmt(postulacion?.estado)}
                </span>
              </div>

              <div className="col-12 col-md-6">
                <strong>Decidido en:</strong>{" "}
                {postulacion?.decidido_en ? fdt(postulacion.decidido_en) : "-"}
              </div>
              <div className="col-12">
                <strong>Motivo :</strong>{" "}
                {fmt(postulacion?.decidido_motivo)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Isla 2: visor del CV grande */}
      {!loading && !err && cvUrl && (
        <div className="card shadow-sm">
          <div className="card-body p-2">
            <object
              data={cvUrl}
              type="application/pdf"
              style={{
                display: "block",
                width: "100%",
                minHeight: "85vh",
                borderRadius: "8px",
              }}
            >
              <div className="p-3 text-center">
                No se pudo previsualizar el PDF.&nbsp;
                <a href={cvUrl} download={`cv_${postulacion?.apellido || id}.pdf`}>Descargar</a>
              </div>
            </object>
          </div>
        </div>
      )}

      {/* Modal para decidir */}
      <DecidirEstadoModal
        show={!!decidirItem}
        item={decidirItem}
        onClose={() => setDecidirItem(null)}
        onDecidido={onDecidido}
      />
    </div>
  );
}
