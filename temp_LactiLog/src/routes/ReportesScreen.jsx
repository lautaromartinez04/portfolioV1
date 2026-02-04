import React, { useState, useEffect } from 'react';
import { getToken, removeTokenOnUnload, removeTokenOnPage } from '../utils/auth';

export const ReportesScreen = () => {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeSrc, setIframeSrc] = useState('');
  const [error, setError] = useState('');

  const handleIframeLoad = () => {
    setIframeLoaded(true);
  };

  useEffect(() => {
    removeTokenOnUnload();
    removeTokenOnPage();

    const token = getToken();

    if (!token) {
      setError('No se encontró el token de sesión. Iniciá sesión nuevamente.');
      return;
    }

    // LOCAL:
    const baseUrl = 'https://192.168.0.99:5091';

    // A FUTURO (cuando abras el puerto y el DNS apunte):
    // const baseUrl = 'https://lactalog.com.ar:5091';

    const urlConToken = `${baseUrl}?token=${encodeURIComponent(token)}`;
    setIframeSrc(urlConToken);
  }, []);

  if (error) {
    return (
      <div className="w-100 d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="w-100">
      {!iframeLoaded && (
        <div
          className="loading-container d-flex flex-column justify-content-center align-items-center h-100"
          style={{ padding: '20px', textAlign: 'center', height: '50vh' }}
        >
          <div className="spinner-border text-warning" role="status">
            <span className="visually-hidden"></span>
          </div>
          <h1>Cargando Reporte</h1>
        </div>
      )}

      {/* Solo renderizamos el iframe cuando ya armamos la URL con el token */}
      {iframeSrc && (
        <iframe
          title="Lactalog Reportes"
          width="100%"
          height="1700"
          src={iframeSrc}
          frameBorder="0"
          allowFullScreen
          onLoad={handleIframeLoad}
          style={{ display: iframeLoaded ? 'block' : 'none' }}
        />
      )}
    </div>
  );
};
