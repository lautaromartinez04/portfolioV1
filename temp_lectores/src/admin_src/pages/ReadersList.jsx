import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTv, faPlus, faSync, faTimes } from '@fortawesome/free-solid-svg-icons';
import { API_URL } from '../config';
import ModalOverlay from '../components/ModalOverlay';
import '../components/Dashboard.css'; // Reusing dashboard styles for tables
import './Pages.css';

const ReadersList = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [newDevice, setNewDevice] = useState({ name: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchDevices();
        const interval = setInterval(fetchDevices, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchDevices = () => {
        fetch(`${API_URL}/api/devices/`)
            .then(res => res.json())
            .then(data => {
                setDevices(data);
                setLoading(false);
            })
            .catch(err => console.error("Error fetching devices:", err));
    };

    const sortDevices = (devices) => {
        return devices.sort((a, b) => {
            const getPriority = (name) => {
                const n = name.toLowerCase();
                if (n.includes('televisor')) return 3;
                if (n.includes('peron')) return 1;
                if (n.includes('tucuman')) return 2;
                return 4;
            };
            const pA = getPriority(a.name || '');
            const pB = getPriority(b.name || '');
            if (pA !== pB) return pA - pB;
            return (a.name || '').localeCompare(b.name || '');
        });
    };

    const sortedDevices = sortDevices([...devices]);

    const handleAddDevice = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (!newDevice.name) return setError('Ingrese un nombre');

        try {
            const response = await fetch(`${API_URL}/api/devices/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newDevice)
            });
            if (!response.ok) throw new Error('Failed to create device');

            setSuccess('Dispositivo creado');
            setNewDevice({ name: '' });
            setShowAddModal(false);
            fetchDevices();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async () => {
        if (!itemToDelete) return;
        try {
            const response = await fetch(`${API_URL}/api/devices/${itemToDelete.id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete');
            setSuccess('Dispositivo eliminado');
            setShowDeleteModal(false);
            setItemToDelete(null);
            fetchDevices();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <h1 className="page-title"><FontAwesomeIcon icon={faTv} /> Visores</h1>
                <div className="header-actions">
                    <button onClick={() => setShowAddModal(true)} className="btn">
                        <FontAwesomeIcon icon={faPlus} /> Nuevo Visor
                    </button>
                    <button onClick={async () => {
                        try {
                            await fetch(`${API_URL}/api/media/sync`, { method: 'POST' });
                            setSuccess('Sincronizando...');
                            setTimeout(() => setSuccess(''), 3000);
                        } catch { setError('Error al sincronizar'); }
                    }} className="btn">
                        <FontAwesomeIcon icon={faSync} /> Sincronizar Todos
                    </button>
                </div>
            </header>

            {(success || error) && (
                <div className="toast-container">
                    <span>{success || error}</span>
                    <button onClick={() => { setSuccess(''); setError(''); }} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><FontAwesomeIcon icon={faTimes} /></button>
                </div>
            )}

            <div className="glass-card">
                {loading ? <div className="spinner"></div> : (
                    <div className="table-responsive">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th className="table-header">Dispositivo</th>
                                    <th className="table-header">IP</th>
                                    <th className="table-header" style={{ textAlign: 'right' }}>Estado | Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedDevices.map(device => (
                                    <tr key={device.id} className="table-row">
                                        <td className="table-cell"><strong>{device.name}</strong></td>
                                        <td className="table-cell">{device.ip_address || '-'}</td>
                                        <td className="table-cell" style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                <div className={`status-pill ${device.is_online ? 'is-active' : 'is-inactive'}`}>
                                                    <div className="status-dot"></div>{device.is_online ? 'ONLINE' : 'OFFLINE'}
                                                </div>
                                                <button onClick={() => { setItemToDelete(device); setShowDeleteModal(true); }} className="btn-delete" style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}>Eliminar</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showAddModal && (
                <ModalOverlay onClose={() => setShowAddModal(false)}>
                    <h3 className="modal-title">Nuevo Visor</h3>
                    <form onSubmit={handleAddDevice}>
                        <input type="text" value={newDevice.name} onChange={e => setNewDevice({ ...newDevice, name: e.target.value })} autoFocus required className="form-input" placeholder="Nombre" style={{ marginBottom: '1rem' }} />
                        <div className="form-actions">
                            <button type="button" onClick={() => setShowAddModal(false)} className="btn">Cancelar</button>
                            <button type="submit" className="btn btn-primary">Guardar</button>
                        </div>
                    </form>
                </ModalOverlay>
            )}

            {showDeleteModal && (
                <ModalOverlay onClose={() => setShowDeleteModal(false)}>
                    <h3 className="modal-title">¿Eliminar?</h3>
                    <p>Se eliminará <strong>{itemToDelete?.name}</strong>.</p>
                    <div className="form-actions">
                        <button onClick={() => setShowDeleteModal(false)} className="btn">Cancelar</button>
                        <button onClick={handleDelete} className="btn btn-delete" style={{ background: 'var(--danger-color)', color: 'white' }}>Eliminar</button>
                    </div>
                </ModalOverlay>
            )}
        </div>
    );
};

export default ReadersList;
