import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLocation } from "react-router-dom";
import { PostulacionesAPI } from "../../api/postulaciones";
import { apiFetch } from "../../api/client";              // 👈 nuevo: para /postulaciones/counts
import "../../styles/Topbar.css";

export default function Topbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [loadingCount, setLoadingCount] = useState(true);
  const boxRef = useRef(null);

  // Mapea ruta → título
  const getTitle = (path) => {
    const p = (path || "").replace(/\/+$/, "");
    if (p.startsWith("/postulaciones")) return "Postulaciones";
    if (p.startsWith("/unidades")) return "Unidades de negocio";
    if (p.startsWith("/puestos")) return "Puestos";
    if (p.startsWith("/usuarios")) return "Usuarios";
    return "Dashboard";
  };
  const title = getTitle(location.pathname);

  // cerrar dropdown si clicás afuera
  useEffect(() => {
    const onDoc = (e) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // ---- Contador de "nuevas" usando /postulaciones/counts (con fallback) ----
  const fetchNewCount = async (signal) => {
    try {
      setLoadingCount(true);

      // 1) Endpoint nuevo: rápido y sin paginar
      try {
        const counts = await apiFetch("/postulaciones/counts", { method: "GET", signal });
        if (counts && typeof counts.nueva === "number") {
          setNewCount(counts.nueva);
          return; // listo
        }
        throw new Error("Counts endpoint sin 'nueva'");
      } catch (_) {
        // 2) Fallback: traigo 200 y filtro en el front (por si counts no está)
        const SAFE_LIMIT = 200;
        const page = await PostulacionesAPI.list({ limit: SAFE_LIMIT, offset: 0, signal });
        const nuevas = Array.isArray(page)
          ? page.filter(p => String(p.estado || "").trim().toLowerCase() === "nueva").length
          : 0;
        setNewCount(nuevas);
      }
    } catch (err) {
      console.error("Topbar count error:", err);
      setNewCount(0);
    } finally {
      setLoadingCount(false);
    }
  };

  useEffect(() => {
    const ctrl = new AbortController();
    const run = () => fetchNewCount(ctrl.signal);
    run();

    // refresco automático cada 60s
    const id = setInterval(run, 60_000);

    // refresco al volver a la pestaña
    const onVisibility = () => { if (document.visibilityState === "visible") run(); };
    // refresco manual desde otras vistas
    const onCustomRefresh = () => run();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("postulaciones:refresh-count", onCustomRefresh);

    return () => {
      ctrl.abort();
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("postulaciones:refresh-count", onCustomRefresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]); // refresca también al cambiar de ruta

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  const handleManualRefresh = () => {
    const ctrl = new AbortController();
    fetchNewCount(ctrl.signal);
  };

  return (
    <header className="app-topbar border-bottom">
      {/* IZQUIERDA: título de la sección */}
      <h1 className="topbar-title h6 m-0 fw-bold">{title}</h1>

      {/* DERECHA: contador + usuario */}
      <div className="d-flex align-items-center gap-3">
        {/* Icono con badge (click refresca manualmente) */}
        <button
          type="button"
          className="topbar-icon-wrap"
          title="Postulaciones nuevas"
          onClick={handleManualRefresh}
          aria-label="Refrescar nuevas"
        >
          <i className="fa-solid fa-file-arrow-up topbar-icon" aria-hidden="true" />
          {!loadingCount && newCount > 0 && (
            <span className="badge counter-badge" aria-live="polite" aria-atomic="true">
              {newCount}
            </span>
          )}
        </button>

        {/* Píldora fija + panel flotante */}
        <div ref={boxRef} className="user-pill">
          <button
            type="button"
            className="user-pill__header"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-haspopup="true"
            aria-controls="userPanel"
          >
            <i className="fa-regular fa-circle-user" />
            <span className="fw-semibold">
              {user?.nombre} {user?.apellido}
            </span>
            <i className={`fa-solid fa-chevron-down ms-1 chevron ${open ? "rot" : ""}`} />
          </button>

          <div id="userPanel" className={`user-panel ${open ? "show" : ""}`}>
            <button className="dropdown-item-danger" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket me-2" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
