import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { UnidadesAPI } from "../../api/unidades";
import "../../styles/UnidadModal.css";

const toast = Swal.mixin({
  toast: true, position: "bottom", timer: 2500,
  showConfirmButton: false, timerProgressBar: true,
});

export default function UnidadEditModal({ show, onClose, unidad, onUpdated }) {
  const [form, setForm] = useState({ nombre: "", descripcion: "" });
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (show && unidad) {
      setForm({ nombre: unidad.nombre || "", descripcion: unidad.descripcion || "" });
      setTimeout(() => ref.current?.querySelector("input[name='nombre']")?.focus(), 0);
    }
  }, [show, unidad]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return toast.fire({ icon: "warning", title: "El nombre es obligatorio" });
    setSaving(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
      };
      const updated = await UnidadesAPI.update(unidad.id, payload);
      toast.fire({ icon: "success", title: "Unidad actualizada" });
      onUpdated?.(updated);
      onClose?.();
    } catch {
      toast.fire({ icon: "error", title: "No se pudo actualizar (¿nombre duplicado?)" });
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-backdrop-custom" onMouseDown={(e)=>{ if(e.target.classList.contains("modal-backdrop-custom")) onClose?.(); }}>
      <div className="modal-card" ref={ref} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">Editar unidad</h5>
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
            <div>
              <label className="form-label">Descripción (opcional)</label>
              <textarea className="form-control" rows="3" name="descripcion" value={form.descripcion} onChange={onChange} />
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
