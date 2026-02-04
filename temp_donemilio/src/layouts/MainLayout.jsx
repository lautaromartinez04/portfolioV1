// src/layouts/MainLayout.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import Topbar from "../components/topbar/Topbar";
import "../styles/MainLayout.css";

const STORAGE_KEY = "ui.sidebar.collapsed";

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [hovering, setHovering] = useState(false); // <--- NUEVO
  const location = useLocation();

  useEffect(() => {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "1") setCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  };

  // Si está colapsada y el mouse está encima -> expandir temporalmente
  const effectiveCollapsed = collapsed && !hovering; // <--- NUEVO

  const title = useMemo(() => {
    const p = location.pathname.replace(/\/+$/, "");
    if (p.startsWith("/postulaciones")) return "Postulaciones";
    if (p.startsWith("/unidades")) return "Unidades";
    if (p.startsWith("/puestos")) return "Puestos";
    if (p.startsWith("/usuarios")) return "Usuarios";
    return "Dashboard";
  }, [location.pathname]);

   return (
    <div className="app-shell sidebar-collapsed">
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}