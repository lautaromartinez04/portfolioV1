import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { UsuariosAPI } from "../api/usuarios";
import UserCreateModal from "../components/users/UserCreateModal";
import UserEditModal from "../components/users/UserEditModal";
import "../styles/Usuarios.css";

const toast = Swal.mixin({
    toast: true,
    position: "bottom",
    timer: 2500,
    showConfirmButton: false,
    timerProgressBar: true,
});

export default function Usuarios() {
    const [data, setData] = useState([]);
    const [q, setQ] = useState("");
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [editUser, setEditUser] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            const res = await UsuariosAPI.list();
            setData(Array.isArray(res) ? res : res?.items || []);
        } catch (e) {
            toast.fire({ icon: "error", title: "No se pudo cargar usuarios" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return data;
        return data.filter((u) =>
            [u.nombre, u.apellido, u.correo, String(u.id)]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(term))
        );
    }, [q, data]);

    const onDelete = async (u) => {
        const res = await Swal.fire({
            title: "Eliminar usuario",
            html: `¿Seguro que querés eliminar a <b>${u.nombre} ${u.apellido}</b>?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
            confirmButtonColor: "#dc3545",
        });
        if (!res.isConfirmed) return;

        try {
            await UsuariosAPI.remove(u.id);
            toast.fire({ icon: "success", title: "Usuario eliminado" });
            setData((arr) => arr.filter((x) => x.id !== u.id));
        } catch (e) {
            toast.fire({ icon: "error", title: "No se pudo eliminar" });
        }
    };

    const onCreated = (u) => {
        // si tu API no devuelve el objeto completo, podemos volver a cargar; por ahora optimista
        setData((arr) => [u, ...arr]);
    };

    const onUpdated = (u) => {
        // si el backend devuelve el usuario actualizado, reemplazamos por id
        setData((arr) => arr.map((x) => (x.id === u.id ? { ...x, ...u } : x)));
    };

    return (
        <div className="usuarios-page">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 m-0">Usuarios</h2>
                <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                    <i className="fa-solid fa-user-plus me-2" />
                    Nuevo usuario
                </button>
            </div>

            <div className="card p-3">
                <div className="row g-2 mb-3">
                    <div className="col-sm-6 col-md-4">
                        <input
                            className="form-control"
                            placeholder="Buscar por nombre, correo o ID…"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="py-4 text-center text-muted">Cargando…</div>
                ) : filtered.length === 0 ? (
                    <div className="py-4 text-center text-muted">Sin resultados</div>
                ) : (
                    <div className="table-responsive usuarios-table-wrap">
                        <table className="table align-middle usuarios-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 80 }}>ID</th>
                                    <th>Nombre</th>
                                    <th>Apellido</th>
                                    <th>Correo</th>
                                    <th style={{ width: 120 }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((u) => (
                                    <tr key={u.id}>
                                        <td className="text-muted">{u.id}</td>
                                        <td>{u.nombre}</td>
                                        <td>{u.apellido}</td>
                                        <td><i className="fa-regular fa-envelope me-2" />{u.correo}</td>
                                        <td>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-sm btn-outline-info"
                                                    onClick={() => setEditUser(u)}
                                                    title="Editar">
                                                    <i className="fa-regular fa-pen-to-square" />

                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => onDelete(u)}
                                                    title="Eliminar"
                                                >
                                                    <i className="fa-regular fa-trash-can" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de creación */}
            <UserCreateModal
                show={showCreate}
                onClose={() => setShowCreate(false)}
                onCreated={onCreated}
            />
            <UserEditModal
                show={!!editUser}
                user={editUser}
                onClose={() => setEditUser(null)}
                onUpdated={onUpdated}
            />
        </div>
    );
}
