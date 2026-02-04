// src/components/sidebar/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import "../../styles/Sidebar.css";

const items = [
  { to: "/dashboard", icon: "fa-solid fa-gauge-high", label: "Dashboard" },
  { to: "/postulaciones", icon: "fa-solid fa-file-lines", label: "Postulaciones" },
  { to: "/unidades", icon: "fa-solid fa-building", label: "Unidades de negocio" },
  //{ to: "/puestos", icon: "fa-solid fa-briefcase", label: "Puestos" },
  { to: "/usuarios", icon: "fa-solid fa-users", label: "Usuarios" },
];

export default function Sidebar() {
  return (
    <aside className="app-sidebar border-end">
      <nav className="nav flex-column gap-1 sidebar-inner">
        {items.map((it) => (
          <NavLink
            style={{minHeight:"44px",whiteSpace:"nowrap", textOverflow:"ellipsis"}}
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `nav-link sidebar-link d-flex align-items-center ${isActive ? "active" : ""}`
            }
          >
            <i className={`${it.icon} sidebar-icon`} /> 
            <span className="sidebar-label">{it.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
