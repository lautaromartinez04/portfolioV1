import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClapperboard, faCloudUploadAlt, faTimes, faSync } from '@fortawesome/free-solid-svg-icons';
import { API_URL } from '../config';
import ModalOverlay from '../components/ModalOverlay';
import '../components/Dashboard.css';
import './Pages.css';

const ActiveVideos = () => {
    const [videos, setVideos] = useState([]);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = () => {
        return fetch(`${API_URL}/api/media?active_only=false`)
            .then(res => res.json())
            .then(data => setVideos(data))
            .catch(err => console.error("Error fetching videos:", err));
    };

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await fetchVideos();
            setSuccess('Lista de videos sincronizada');
            setTimeout(() => setSuccess(''), 3000);
        } catch {
            setError('Error al sincronizar');
        } finally {
            setTimeout(() => setIsSyncing(false), 500); // Small delay for visual effect
        }
    };

    const handleToggleVideo = async (video) => {
        try {
            const res = await fetch(`${API_URL}/api/media/${video.id}/status?is_active=${!video.is_active}`, { method: 'PATCH' });
            if (!res.ok) throw new Error("Failed");
            fetchVideos();
        } catch (err) { setError(err.message); }
    };

    const handleDelete = async () => {
        if (!itemToDelete) return;
        try {
            await fetch(`${API_URL}/api/media/${itemToDelete.id}`, { method: 'DELETE' });
            setSuccess('Video eliminado');
            setShowDeleteModal(false);
            setItemToDelete(null);
            fetchVideos();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) { setError(err.message); }
    };

    const handleUploadVideo = async (e) => {
        e.preventDefault();
        if (!selectedFile) return;
        setUploading(true);
        setError('');
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const res = await fetch(`${API_URL}/api/media`, { method: 'POST', body: formData });
            if (!res.ok) throw new Error('Fallo al subir');
            setSelectedFile(null);
            setShowUploadModal(false);
            fetchVideos();
            setSuccess('Video subido');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) { setError(err.message); }
        finally { setUploading(false); }
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <h1 className="page-title"><FontAwesomeIcon icon={faClapperboard} /> Videos</h1>
                <div className="header-actions">
                    <button
                        onClick={handleSync}
                        className="btn"
                        style={{ backgroundColor: '#3b82f6', color: 'white', marginRight: '1rem' }}
                        disabled={isSyncing}
                    >
                        <FontAwesomeIcon icon={faSync} spin={isSyncing} style={{ marginRight: '0.5rem' }} />
                        {isSyncing ? 'Sincronizando...' : 'Sincronizar'}
                    </button>
                    <button onClick={() => setShowUploadModal(true)} className="btn btn-primary">
                        <FontAwesomeIcon icon={faCloudUploadAlt} /> Subir Video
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
                {videos.length === 0 ? <p style={{ opacity: 0.6, textAlign: 'center', padding: '2rem' }}>No hay videos.</p> : (
                    <div className="table-responsive">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th className="table-header">Video</th>
                                    <th className="table-header" style={{ textAlign: 'right' }}>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {videos.map(video => (
                                    <tr key={video.id} className="table-row">
                                        <td className="table-cell">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                                <div
                                                    style={{ display: 'flex' }}
                                                    onMouseEnter={(e) => {
                                                        const vid = e.currentTarget.querySelector('video');
                                                        if (vid) {
                                                            vid.playbackRate = 2.0;
                                                            vid.play().catch(() => { });
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        const vid = e.currentTarget.querySelector('video');
                                                        if (vid) {
                                                            vid.pause();
                                                            vid.currentTime = 1.0; // Reset to same frame as thumbnail
                                                        }
                                                    }}
                                                >
                                                    <video
                                                        src={`${API_URL}/static/videos/${video.filename}#t=1.0`}
                                                        className="video-preview-mini"
                                                        muted
                                                        loop
                                                        preload="metadata"
                                                    />
                                                </div>
                                                <span style={{ fontWeight: 500, fontSize: '1.1rem' }}>{video.filename}</span>
                                            </div>
                                        </td>
                                        <td className="table-cell" style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                {/* Clickable Status Pill */}
                                                <div
                                                    onClick={() => handleToggleVideo(video)}
                                                    className={`status-pill clickable ${video.is_active ? 'is-active' : 'is-inactive'}`}
                                                    title="Click para cambiar estado"
                                                >
                                                    <div className="status-dot"></div>{video.is_active ? 'ACTIVO' : 'INACTIVO'}
                                                </div>

                                                {/* Standard Delete Button */}
                                                <button
                                                    onClick={() => { setItemToDelete(video); setShowDeleteModal(true); }}
                                                    className="btn-delete"
                                                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}
                                                >
                                                    Eliminar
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

            {showUploadModal && (
                <ModalOverlay onClose={() => setShowUploadModal(false)}>
                    <h3 className="modal-title">Subir Video</h3>
                    <form onSubmit={handleUploadVideo}>
                        <input type="file" accept="video/mp4,video/webm" onChange={e => setSelectedFile(e.target.files[0])} required className="form-input" style={{ marginBottom: '1rem', padding: '0.5rem' }} />
                        <div className="form-actions">
                            <button type="button" onClick={() => setShowUploadModal(false)} className="btn">Cancelar</button>
                            <button type="submit" disabled={uploading} className="btn btn-primary">{uploading ? 'Subiendo...' : 'Subir'}</button>
                        </div>
                    </form>
                </ModalOverlay>
            )}

            {showDeleteModal && (
                <ModalOverlay onClose={() => setShowDeleteModal(false)}>
                    <h3 className="modal-title">¿Eliminar Video?</h3>
                    <div className="form-actions">
                        <button onClick={() => setShowDeleteModal(false)} className="btn">Cancelar</button>
                        <button onClick={handleDelete} className="btn btn-delete" style={{ background: 'var(--danger-color)', color: 'white' }}>Eliminar</button>
                    </div>
                </ModalOverlay>
            )}
        </div>
    );
};

export default ActiveVideos;
