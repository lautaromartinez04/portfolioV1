import React from "react";
import { useNavigate, Link } from "react-router-dom";
import "../../styles/PostulacionCard.css";

function estadoBadgeClass(s) {
  const S = (s || "").toLowerCase();
  if (S === "nueva") return "badge text-bg-info";
  if (S === "destacada") return "badge text-bg-success";
  if (S === "posible") return "badge text-bg-warning";
  if (S === "descartada") return "badge text-bg-danger";
  return "badge text-bg-light";
}

function formatDateAR(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d)) return "-";
  return d.toLocaleString("es-AR", { dateStyle: "short", timeStyle: "medium" });
}

export default function PostulacionCard({
  item,
  onDecidir,
  onDelete,
  unidadById,
  puestoById,
  userById,
}) {
  const navigate = useNavigate();

  const estado = (item.estado || "").toLowerCase();
  const fecha = formatDateAR(item.created_at || item.decidido_en);

  // Resolver Unidad / Puesto (cast a Number por si vienen como string)
  const unidadNombre =
    item?.unidad?.nombre ??
    item?.unidad_nombre ??
    unidadById?.get?.(Number(item.unidad_id))?.nombre ??
    "-";

  const puestoNombre =
    item?.puesto?.nombre ??
    item?.puesto_nombre ??
    puestoById?.get?.(Number(item.puesto_id))?.nombre ??
    "-";

  // Decidido por: nombre de usuario si está disponible
  const decidedUser = userById?.get?.(Number(item.decidido_por_user_id)) || null;
  const decididoPor =
    decidedUser?.nombre || decidedUser?.full_name || decidedUser?.username ||
    (item.decidido_por_user_id ? `#${item.decidido_por_user_id}` : "");

  const descripcion = item.nota ?? item.descripcion ?? "";

  const goDetalle = () => navigate(`/postulaciones/${item.id}`);

  return (
    <div className="post-card post-card--wide">
      <div className="post-card__head">
        <div className="post-card__title">
          <i className="fa-regular fa-id-card me-2" />
          <Link className="btn btn-link p-0 fw-semibold text-decoration-none text-reset fs-4" to={`/postulaciones/${item.id}`}>
            {item.nombre} {item.apellido}
          </Link>
        </div>
        <span className={estadoBadgeClass(estado)}>
          {estado ? estado[0].toUpperCase() + estado.slice(1) : "-"}
        </span>
      </div>

      <div className="post-card__meta">
        <div className="meta-item">
          <i className="fa-regular fa-envelope me-2" />
          {item.correo || "-"}
        </div>
        <div className="meta-item">
          <i className="fa-solid fa-phone me-2" />
          {item.telefono || "-"}
        </div>
        <div className="meta-item">
          <i className="fa-solid fa-building me-2" />
          {unidadNombre}
        </div>
        <div className="meta-item">
          <i className="fa-solid fa-briefcase me-2" />
          {puestoNombre}
        </div>
      </div>

      {!!descripcion && <div className="post-card__desc mt-2">{descripcion}</div>}

      {(item.decidido_motivo || decididoPor) && (
        <div className="mt-2 small text-muted">
          {item.decidido_motivo ? `Motivo: ${item.decidido_motivo}` : ""}
          {item.decidido_motivo && decididoPor ? " · " : ""}
          {decididoPor ? `Decidido por ${decididoPor}` : ""}
        </div>
      )}

      <div className="post-card__foot">
        <small className="text-muted">{fecha}</small>

        <div className="d-flex gap-2">
          {/* Cambiar estado */}
          <button
            className="btn btn-sm btn-outline-secondary"
            title="Cambiar estado"
            onClick={() => onDecidir(item)}
          >
            Decidir
          </button>

          {/* Único botón de navegación (detalle y desde ahí se ve el CV) */}
          <button
            className="btn btn-sm btn-outline-primary"
            title="Ver"
            onClick={goDetalle}
          >
            Ver
          </button>

          {/* Eliminar */}
          <button
            className="btn btn-sm btn-outline-danger"
            title="Eliminar"
            onClick={() => onDelete(item)}
          >
            <i className="fa-regular fa-trash-can" />
          </button>
        </div>
      </div>
    </div>
  );
}
