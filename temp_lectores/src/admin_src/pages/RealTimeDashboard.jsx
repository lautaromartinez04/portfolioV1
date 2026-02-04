import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faBarcode, faClock } from '@fortawesome/free-solid-svg-icons';
import { API_URL } from '../config';
import '../components/Dashboard.css'; // Reusing global styles
import './Pages.css';

const RealTimeDashboard = () => {
    const [scans, setScans] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef(null);

    // Auto-scroll logic could go here if needed, but for now we list latest first

    // Load history on mount
    useEffect(() => {
        fetch(`${API_URL}/api/scans/history`)
            .then(res => res.json())
            .then(data => {
                const history = data.map(log => ({
                    id: log.id, // Use DB ID
                    timestamp: log.timestamp && !log.timestamp.endsWith('Z') ? `${log.timestamp}Z` : log.timestamp, // Force UTC
                    barcode: log.barcode,
                    product: JSON.parse(log.product_json || '{}'),
                    reader: log.device_name || 'Desconocido'
                }));
                setScans(history);
            })
            .catch(console.error);
    }, []);

    useEffect(() => {
        const addScan = (scanData) => {
            const newId = scanData.id || Date.now() + Math.random();
            const newScan = {
                id: newId,
                timestamp: new Date().toISOString(), // Use ISO string
                barcode: scanData.barcode,
                product: scanData.product,
                reader: scanData.device_name || 'Desconocido'
            };

            setScans(prev => {
                // Check for duplicates by ID if available
                if (scanData.id && prev.some(s => s.id === scanData.id)) {
                    return prev;
                }
                return [newScan, ...prev].slice(0, 50);
            });
        };

        let ws = null;
        let reconnectTimeout = null;

        const connectWs = () => {
            // If we already have a connection, don't create another
            if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

            const wsUrl = API_URL.replace('http', 'ws') + '/ws/admin';
            ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log("Connected to Admin WS");
                setIsConnected(true);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'scan_event') {
                        addScan(data);
                    }
                } catch (e) {
                    console.error("WS Parse error", e);
                }
            };

            ws.onclose = () => {
                console.log("Disconnected from Admin WS");
                setIsConnected(false);
                // Only reconnect if we are still wanted (i.e. effect hasn't cleaned up)
                if (wsRef.current) {
                    reconnectTimeout = setTimeout(connectWs, 3000);
                }
            };
        };

        connectWs();

        return () => {
            // Cleanup
            if (wsRef.current) {
                const tempWs = wsRef.current;
                wsRef.current = null; // Signal that we are unmounting
                tempWs.close();
            }
            if (reconnectTimeout) clearTimeout(reconnectTimeout);
        };
    }, []);

    const [searchTerm, setSearchTerm] = useState('');

    // Filter scans
    const filteredScans = scans.filter(scan => {
        const term = searchTerm.toLowerCase();
        const barcode = scan.barcode?.toLowerCase() || '';
        const name = scan.product?.descripcion?.toLowerCase() || '';
        const reader = scan.reader?.toLowerCase() || '';
        return barcode.includes(term) || name.includes(term) || reader.includes(term);
    });

    const getStatusBadge = (product) => {
        if (!product) return null;
        // Map backend types to UI badges
        const type = product.tipo_accion;
        if (type === 'OFERTA' || type === 'PROMO') {
            return <span className="status-badge badge-offer">OFERTA</span>;
        }
        if (type === 'PQUIEBRE') {
            return <span className="status-badge badge-bulk">PUNTO DE QUIEBRE</span>;
        }
        return null;
    };

    return (
        <>
            <div className="page-container">
                <header className="page-header">
                    <h1 className="page-title">
                        <FontAwesomeIcon icon={faChartLine} /> Dashboard en Vivo
                    </h1>
                    <div className={`status-pill ${isConnected ? 'is-active' : 'is-inactive'}`}>
                        <div className="status-dot"></div> {isConnected ? 'CONECTADO' : 'DESCONECTADO'}
                    </div>
                </header>

                <div className="glass-card" style={{ minHeight: '60vh' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0, opacity: 0.8 }}>Últimas Solicitudes</h3>
                        <input
                            type="text"
                            placeholder="Buscar por código, producto o lector..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>

                    {filteredScans.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
                            <FontAwesomeIcon icon={faBarcode} size="3x" style={{ marginBottom: '1rem' }} />
                            <p>{searchTerm ? 'No se encontraron resultados' : 'Esperando escaneos...'}</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th className="table-header">Hora</th>
                                        <th className="table-header">Lector</th>
                                        <th className="table-header">Código</th>
                                        <th className="table-header">Producto</th>
                                        <th className="table-header" style={{ textAlign: 'right' }}>Precio</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredScans.map(scan => {
                                        const isError = scan.product && scan.product.error;
                                        const rowStyle = isError ?
                                            { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderLeft: '4px solid #ef4444' } :
                                            {};

                                        return (
                                            <tr key={scan.id} className="table-row scan-row-anim" style={rowStyle}>
                                                <td className="table-cell">
                                                    <FontAwesomeIcon icon={faClock} style={{ marginRight: '0.5rem', opacity: 0.6 }} />
                                                    {new Date(scan.timestamp).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' })}
                                                </td>
                                                <td className="table-cell" style={{ fontWeight: 600, color: '#60a5fa' }}>
                                                    {scan.reader}
                                                </td>
                                                <td className="table-cell" style={{ fontFamily: 'monospace', opacity: 0.9 }}>
                                                    {scan.barcode}
                                                </td>
                                                <td className="table-cell">
                                                    {isError ? (
                                                        <span style={{ color: '#ef4444', fontWeight: 'bold' }}>
                                                            <FontAwesomeIcon icon={faBarcode} style={{ marginRight: '0.5rem' }} />
                                                            {scan.product.error}
                                                        </span>
                                                    ) : (
                                                        scan.product ? (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                <span style={{ fontWeight: 500 }}>{scan.product.descripcion}</span>
                                                                {getStatusBadge(scan.product)}
                                                            </div>
                                                        ) : (
                                                            <span style={{ opacity: 0.5, fontStyle: 'italic' }}>No encontrado</span>
                                                        )
                                                    )}
                                                </td>
                                                <td className="table-cell" style={{ textAlign: 'right', fontWeight: 'bold', color: isError ? '#ef4444' : '#4ade80' }}>
                                                    {isError ? '-' : (scan.product ? `$${scan.product.precio}` : '-')}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .scan-row-anim {
                    animation: highlightFade 2s ease-out;
                }
                @keyframes highlightFade {
                    0% { background-color: rgba(59, 130, 246, 0.3); }
                    100% { background-color: transparent; } 
                }
                .search-input {
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    border: 1px solid rgba(255,255,255,0.1);
                    background: rgba(0,0,0,0.2);
                    color: white;
                    width: 300px;
                    outline: none;
                    transition: all 0.2s;
                }
                .search-input:focus {
                    border-color: #60a5fa;
                    background: rgba(0,0,0,0.4);
                }
                .status-badge {
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    text-transform: uppercase;
                }
                .badge-offer {
                    background: rgba(16, 185, 129, 0.2);
                    color: #34d399;
                    border: 1px solid rgba(16, 185, 129, 0.3);
                }
                .badge-bulk {
                    background: rgba(139, 92, 246, 0.2);
                    color: #a78bfa;
                    border: 1px solid rgba(139, 92, 246, 0.3);
                }
            `}</style>
        </>

    );
};

export default RealTimeDashboard;
