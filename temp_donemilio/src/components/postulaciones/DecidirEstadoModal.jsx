import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { PostulacionesAPI } from "../../api/postulaciones";
import "../../styles/DecidirEstadoModal.css";

const toast = Swal.mixin({ toast: true, position: "bottom", timer: 2500, showConfirmButton: false, timerProgressBar: true });

const ESTADOS = [
  { value: "Destacada", label: "Destacada" },
  { value: "Posible",   label: "Posible" },
  { value: "Descartada",label: "Descartada" },
  { value: "Nueva",label: "Nueva" }
];

export default function DecidirEstadoModal({ show, onClose, item, onDecidido }) {
  const [estado, setEstado] = useState("Destacada");
  const [motivo, setMotivo] = useState("");
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (show) {
      // si el estado actual ya está entre las opciones, usarlo como default
      const curr = String(item?.estado || "").toLowerCase();
      const exists = ESTADOS.some(e => e.value === curr);
      setEstado(exists ? curr : "Destacada");
      setMotivo("");
      setTimeout(() => ref.current?.querySelector("select")?.focus(), 0);
    }
  }, [show, item]);

  const submit = async (e) => {
    e.preventDefault();
    if (!estado) return;
    setSaving(true);
    try {
      const payload = { estado, motivo: motivo?.trim() || null };
      const upd = await PostulacionesAPI.decidir(item.id, payload);
      toast.fire({ icon: "success", title: "Estado actualizado" });
      onDecidido?.(upd);
      onClose?.();
    } catch {
      toast.fire({ icon: "error", title: "No se pudo actualizar el estado" });
    } finally {
      setSaving(false);
    }
  };

  if (!show || !item) return null;

  return (
    <div
      className="modal-backdrop-custom"
      onMouseDown={(e) => { if (e.target.classList.contains("modal-backdrop-custom")) onClose?.(); }}
    >
      <div className="modal-card" ref={ref} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">Cambiar estado — {item.nombre} {item.apellido}</h5>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="mb-2">
              <label className="form-label">Nuevo estado</label>
              <select className="form-select" value={estado} onChange={(e)=>setEstado(e.target.value)}>
                {ESTADOS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Motivo (opcional)</label>
              <textarea
                className="form-control"
                rows="3"
                value={motivo}
                onChange={(e)=>setMotivo(e.target.value)}
                placeholder="Ej.: cumple todos los requisitos / no tiene disponibilidad, etc."
              />
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Guardando..." : "Confirmar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
