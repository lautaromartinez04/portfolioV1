import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { PuestosAPI } from "../../api/puestos";
import "../../styles/PuestoModal.css";

const toast = Swal.mixin({
  toast: true, position: "bottom", timer: 2500,
  showConfirmButton: false, timerProgressBar: true,
});

export default function PuestoQuickCreateModal({ show, onClose, unidad, onCreated }) {
  const [form, setForm] = useState({ nombre: "", descripcion: "", activo: true });
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (show) {
      setForm({ nombre: "", descripcion: "", activo: true });
      setTimeout(() => ref.current?.querySelector("input[name='nombre']")?.focus(), 0);
    }
  }, [show]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return toast.fire({ icon: "warning", title: "El nombre es obligatorio" });
    setSaving(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        unidad_id: unidad.id,
        activo: !!form.activo,
      };
      const created = await PuestosAPI.create(payload);
      toast.fire({ icon: "success", title: "Puesto creado" });
      onCreated?.(created);
      onClose?.();
    } catch {
      toast.fire({ icon: "error", title: "No se pudo crear el puesto" });
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-backdrop-custom" onMouseDown={(e)=>{ if(e.target.classList.contains("modal-backdrop-custom")) onClose?.(); }}>
      <div className="modal-card" ref={ref} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">Nuevo puesto en “{unidad?.nombre}”</h5>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="modal-body">
            <div className="mb-2">
              <label className="form-label">Nombre</label>
              <input className="form-control" name="nombre" value={form.nombre} onChange={onChange} />
            </div>
            <div className="mb-2">
              <label className="form-label">Descripción (opcional)</label>
              <textarea className="form-control" rows="3" name="descripcion" value={form.descripcion} onChange={onChange} />
            </div>
            <div className="form-check">
              <input id="pq-activo" className="form-check-input" type="checkbox" name="activo" checked={form.activo} onChange={onChange} />
              <label className="form-check-label" htmlFor="pq-activo">Activo</label>
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
