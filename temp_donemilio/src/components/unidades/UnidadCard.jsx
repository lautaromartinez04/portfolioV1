import React, { useState } from "react";
import PuestoQuickCreateModal from "../puestos/PuestoQuickCreateModal";
import PuestoEditModal from "../puestos/PuestoEditModal";
import { PuestosAPI } from "../../api/puestos";
import "../../styles/UnidadCard.css";

export default function UnidadCard({
  unidad,
  onEdit,
  onDelete,
  onPuestoCreated,
  onPuestoUpdated,
  onPuestoDeleted,
  defaultCollapsed = true,
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [showCreatePuesto, setShowCreatePuesto] = useState(false);
  const [editPuesto, setEditPuesto] = useState(null);

  const handleCreated = (p) => onPuestoCreated(unidad.id, p);
  const handleUpdated = (p) => onPuestoUpdated(unidad.id, p);

  const handleDeletePuesto = async (p) => {
    await PuestosAPI.remove(p.id);
    onPuestoDeleted(unidad.id, p.id);
  };

  const puestos = unidad.puestos || [];

  return (
    <div className="card-unit">
      <div className="unit-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          
          <h3 className="unit-title m-0">
            <i className="fa-solid fa-building me-2" />
            {unidad.nombre}
          </h3>
        </div>

        <div className="unit-actions d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={onEdit}
            title="Editar unidad"
          >
            <i className="fa-regular fa-pen-to-square" />
          </button>
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={onDelete}
            title="Eliminar unidad"
          >
            <i className="fa-regular fa-trash-can" />
          </button>
          <button
            className="btn btn-sm btn-outline-secondary me-2 toggle-btn"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expandir" : "Colapsar"}
          >
            <i
              className={`fa-solid fa-chevron-${
                collapsed ? "right" : "down"
              } transition-icon`}
            />
          </button>
        </div>
      </div>

      {/* Contenido colapsable */}
      <div
        className={`unit-body collapse-container ${
          collapsed ? "collapsed" : "expanded"
        }`}
      >
        <div className="unit-puestos">
          {puestos.length === 0 ? (
            <div className="text-muted">Sin puestos en esta unidad.</div>
          ) : (
            puestos.map((p) => (
              <div key={p.id} className="puesto-item">
                <div className="puesto-left">
                  <i className="fa-solid fa-briefcase" />
                  <div>
                    <div className="puesto-name">{p.nombre}</div>
                    {p.descripcion && (
                      <div className="puesto-desc">{p.descripcion}</div>
                    )}
                  </div>
                </div>
                <div className="puesto-actions d-flex gap-2 align-items-center">
                  {p.activo ? (
                    <span className="badge text-bg-success me-2 p-2">Activo</span>
                  ) : (
                    <span className="badge text-bg-secondary">Inactivo</span>
                  )}
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setEditPuesto(p)}
                    title="Editar puesto"
                  >
                    <i className="fa-regular fa-pen-to-square" />
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDeletePuesto(p)}
                    title="Eliminar puesto"
                  >
                    <i className="fa-regular fa-trash-can" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="unit-footer mt-3">
          <button
            className="btn btn-sm btn-primary"
            onClick={() => setShowCreatePuesto(true)}
            title="Agregar puesto"
          >
            <i className="fa-solid fa-plus me-2" />
            Agregar puesto
          </button>
        </div>
      </div>

      {/* Modales */}
      <PuestoQuickCreateModal
        show={showCreatePuesto}
        onClose={() => setShowCreatePuesto(false)}
        unidad={unidad}
        onCreated={handleCreated}
      />
      <PuestoEditModal
        show={!!editPuesto}
        onClose={() => setEditPuesto(null)}
        puesto={editPuesto}
        onUpdated={handleUpdated}
        unidades={[unidad]}
      />
    </div>
  );
}
