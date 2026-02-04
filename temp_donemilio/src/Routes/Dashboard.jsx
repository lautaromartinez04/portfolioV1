// src/Routes/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        const res = await apiFetch("/postulaciones/counts", { signal: ctrl.signal });
        if (cancelled) return;                      // no tocar estado si ya se desmontó
        setCounts(res || null);
        setError("");
      } catch (err) {
        // Ignorar aborts del fetch (StrictMode/unmount)
        if (err?.name === "AbortError") return;
        console.error("Error al cargar counts:", err);
        if (cancelled) return;
        setError("No se pudieron obtener los datos.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort(); // esto dispara el AbortError que ahora ignoramos
    };
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 m-0">Dashboard</h1>
      </div>

      <div className="alert alert-success">
        Hola <b>{user?.nombre} {user?.apellido}</b> — ¡sesión iniciada!
      </div>

      <hr />

      <h5 className="mt-3 mb-3">Resumen de postulaciones</h5>

      {loading && <p>Cargando estadísticas...</p>}
      {error && <p className="text-danger">{error}</p>}

      {!loading && counts && (
        <div className="row g-3">
          <div className="col-md-3 col-6">
            <div className="card text-center border-primary">
              <div className="card-body">
                <h6 className="text-primary mb-1">Nuevas</h6>
                <h3 className="fw-bold">{counts.nueva}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-6">
            <div className="card text-center border-warning">
              <div className="card-body">
                <h6 className="text-warning mb-1">Posibles</h6>
                <h3 className="fw-bold">{counts.posible}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-6">
            <div className="card text-center border-info">
              <div className="card-body">
                <h6 className="text-info mb-1">Destacadas</h6>
                <h3 className="fw-bold">{counts.destacada}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-6">
            <div className="card text-center border-danger">
              <div className="card-body">
                <h6 className="text-danger mb-1">Descartadas</h6>
                <h3 className="fw-bold">{counts.descartada}</h3>
              </div>
            </div>
          </div>

          <div className="col-12 mt-2">
            <div className="card text-center border-secondary">
              <div className="card-body">
                <h6 className="text-secondary mb-1">Total</h6>
                <h3 className="fw-bold">{counts.total}</h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
