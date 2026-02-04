// src/Routes/Login.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";
import "../styles/Login.css";

const toast = Swal.mixin({
    toast: true,
    position: "bottom",
    timer: 2500,
    showConfirmButton: false,
    timerProgressBar: true,
});

export default function Login() {
    const navigate = useNavigate();
    const { login, remember: rememberCtx, setRemember } = useAuth();
    const [form, setForm] = useState({ email: "demo@demo.com", password: "demo", remember: rememberCtx });
    const [loading, setLoading] = useState(false);

    // ...

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();

        // DEMO MODE: Allow any input. Use entered values or specific demo defaults.
        const emailToUse = form.email || "demo@donemilio.com";
        const passwordToUse = form.password || "demo";

        setLoading(true);
        try {
            await login(emailToUse, passwordToUse, form.remember);
            navigate("/dashboard", { replace: true });
        } catch (err) {
            console.error(err);
            toast.fire({ icon: "error", title: "Error en Demo", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
            <div className="w-100" style={{ maxWidth: "400px" }}>
                <div className="card shadow-sm border-0">
                    <div className="card-body p-4">
                        <h1 className="h4 mb-4 text-center">Don Emilio CVs App</h1>

                        <form onSubmit={onSubmit} autoComplete="on">
                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    name="email"
                                    autoComplete="username"
                                    value={form.email}
                                    onChange={onChange}
                                    autoFocus
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Contraseña</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    name="password"
                                    autoComplete="current-password"
                                    value={form.password}
                                    onChange={onChange}
                                />
                            </div>

                            <div className="form-check mb-3">
                                <input
                                    id="remember"
                                    className="form-check-input"
                                    type="checkbox"
                                    name="remember"
                                    checked={form.remember}
                                    onChange={onChange}
                                />
                                <label className="form-check-label" htmlFor="remember">
                                    Recordarme
                                </label>
                            </div>

                            <button className="btn btn-primary w-100" disabled={loading}>
                                {loading ? "Ingresando..." : "Ingresar"}
                            </button>
                        </form>
                    </div>
                </div>

                <p className="text-center mt-3 text-muted small">
                </p>
            </div>
        </div>
    );
}
