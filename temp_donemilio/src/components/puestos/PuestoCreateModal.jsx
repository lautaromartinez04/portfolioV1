import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { PuestosAPI } from "../../api/puestos";
import "../../styles/PuestoModal.css";

const toast = Swal.mixin({
  toast: true, position: "bottom", timer: 2500,
  showConfirmButton: false, timerProgressBar: true,
});

export default function PuestoCreateModal({ show, onClose, onCreated, unidades }) {
  const [form, setForm] = useState({ nombre: "", descripcion: "", unidad_id: "", activo: true });
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (show) {
      setForm({ nombre: "", descripcion: "", unidad_id: "", activo: true });
      setTimeout(() => ref.current?.querySelector("input[name='nombre']")?.focus(), 0);
    }
  }, [show]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const validate = () => {
    if (!form.nombre.trim()) return "El nombre es obligatorio";
    if (!form.unidad_id) return "Seleccioná la unidad";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.fire({ icon: "warning", title: err });

    setSaving(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        unidad_id: Number(form.unidad_id),
        activo: !!form.activo,
      };
      const created = await PuestosAPI.create(payload);
      toast.fire({ icon: "success", title: "Puesto creado" });
      onCreated?.(created);
      onClose?.();
    } catch {
      toast.fire({ icon: "error", title: "No se pudo crear (¿nombre duplicado?)" });
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-backdrop-custom" onMouseDown={(e)=>{ if(e.target.classList.contains("modal-backdrop-custom")) onClose?.(); }}>
      <div className="modal-card" ref={ref} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">Nuevo puesto</h5>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}><i className="fa-solid fa-xmark" /></button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="modal-body">
            <div className="row g-2">
              <div className="col-12">
                <label className="form-label">Nombre</label>
                <input className="form-control" name="nombre" value={form.nombre} onChange={onChange} />
              </div>
              <div className="col-12">
                <label className="form-label">Unidad</label>
                <select className="form-select" name="unidad_id" value={form.unidad_id} onChange={onChange}>
                  <option value="">— Elegí una unidad —</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>{u.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Descripción (opcional)</label>
                <textarea className="form-control" rows="3" name="descripcion" value={form.descripcion} onChange={onChange} />
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input id="pc-activo" className="form-check-input" type="checkbox" name="activo" checked={form.activo} onChange={onChange} />
                  <label className="form-check-label" htmlFor="pc-activo">Activo</label>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
