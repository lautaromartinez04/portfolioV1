import React, { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { UsuariosAPI } from "../../api/usuarios";
import "../../styles/UserCreateModal.css";

const toast = Swal.mixin({
  toast: true,
  position: "bottom",
  timer: 2500,
  showConfirmButton: false,
  timerProgressBar: true,
});

export default function UserCreateModal({ show, onClose, onCreated }) {
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    password: "",
    confirm: "",
  });
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (show) {
      setForm({ nombre: "", apellido: "", correo: "", password: "", confirm: "" });
      // foco al primer input
      setTimeout(() => dialogRef.current?.querySelector("input")?.focus(), 0);
    }
  }, [show]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    if (!form.nombre.trim() || !form.apellido.trim()) return "Nombre y apellido son obligatorios";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) return "Correo inválido";
    if (form.password.length < 6) return "La contraseña debe tener al menos 6 caracteres";
    if (form.password !== form.confirm) return "Las contraseñas no coinciden";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast.fire({ icon: "warning", title: err });
      return;
    }
    setSaving(true);
    try {
      // esta app es solo de admins: creamos como Admin
      const payload = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        password: form.password,
        role: "Admin",
      };
      const created = await UsuariosAPI.create(payload);
      toast.fire({ icon: "success", title: "Usuario creado" });
      onCreated?.(created);
      onClose?.();
    } catch (e2) {
      toast.fire({ icon: "error", title: "No se pudo crear el usuario" });
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-backdrop-custom" onMouseDown={(e) => {
      // click fuera para cerrar
      if (e.target.classList.contains("modal-backdrop-custom")) onClose?.();
    }}>
      <div className="modal-card" ref={dialogRef} onMouseDown={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">Nuevo usuario</h5>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="modal-body">
            <div className="row g-2">
              <div className="col-md-6">
                <label className="form-label">Nombre</label>
                <input className="form-control" name="nombre" value={form.nombre} onChange={onChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Apellido</label>
                <input className="form-control" name="apellido" value={form.apellido} onChange={onChange} />
              </div>
              <div className="col-12">
                <label className="form-label">Correo</label>
                <input type="email" className="form-control" name="correo" value={form.correo} onChange={onChange} autoComplete="email"/>
              </div>
              <div className="col-md-6">
                <label className="form-label">Contraseña</label>
                <input type="password" className="form-control" name="password" value={form.password} onChange={onChange} autoComplete="new-password"/>
              </div>
              <div className="col-md-6">
                <label className="form-label">Confirmar contraseña</label>
                <input type="password" className="form-control" name="confirm" value={form.confirm} onChange={onChange} autoComplete="new-password"/>
              </div>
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
