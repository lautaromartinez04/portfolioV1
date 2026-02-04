import React, { useEffect, useState } from 'react';
import { getApiUrl } from '../utils/api';

const ConfigScreen = ({ onSave }) => {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${getApiUrl()}/api/devices/`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        setDevices(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching devices:", err);
        setError('Error al cargar dispositivos. Verifique la conexión.');
        setLoading(false);
      });
  }, []);

  const handleSave = () => {
    if (selectedDevice) {
      onSave(selectedDevice);
    }
  };

  if (loading) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(255, 255, 255, 0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p>Cargando dispositivos...</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <p style={{ fontSize: '1.2rem', color: '#f87171' }}>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      position: 'relative'
    }}>
      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
        pointerEvents: 'none'
      }}></div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(20px)',
        padding: '3rem',
        borderRadius: '24px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        maxWidth: '500px',
        width: '100%',
        zIndex: 1
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: '700',
          color: 'white',
          textAlign: 'center',
          marginBottom: '2rem',
          textShadow: '0 2px 10px rgba(0,0,0,0.2)'
        }}>
          Configuración inicial
        </h1>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.75rem',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '1.1rem',
            fontWeight: '500'
          }}>
            ¿Qué lector soy?
          </label>
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1.1rem',
              borderRadius: '12px',
              border: '2px solid rgba(255, 255, 255, 0.2)',
              background: 'rgba(0, 0, 0, 0.2)',
              color: 'white',
              outline: 'none',
              cursor: 'pointer',
              appearance: 'none',
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 1rem center',
              backgroundSize: '1.2em'
            }}
          >
            <option value="" style={{ color: 'black' }}>Seleccione un dispositivo...</option>
            {devices.map(device => (
              <option
                key={device.id}
                value={device.id}
                style={{ color: device.is_online ? '#9ca3af' : 'black' }}
                disabled={device.is_online}
              >
                {device.name} {device.is_online ? '(En uso)' : ''}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSave}
          disabled={!selectedDevice}
          style={{
            width: '100%',
            padding: '1rem',
            fontSize: '1.1rem',
            fontWeight: '700',
            color: 'white',
            background: !selectedDevice
              ? 'rgba(255, 255, 255, 0.1)'
              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            border: 'none',
            borderRadius: '12px',
            cursor: !selectedDevice ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            opacity: !selectedDevice ? 0.5 : 1,
            boxShadow: !selectedDevice ? 'none' : '0 10px 30px rgba(16, 185, 129, 0.3)'
          }}
        >
          Guardar y Conectar
        </button>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' }}>
          Presiona <kbd style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 5px', borderRadius: '4px' }}>F4</kbd> para resetear servidor
        </div>
      </div>
    </div>
  );
};

export default ConfigScreen;
