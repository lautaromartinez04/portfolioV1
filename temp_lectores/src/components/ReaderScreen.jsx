import React, { useEffect, useState, useRef, useCallback } from 'react';
import { getApiUrl, getWsUrl } from '../utils/api';
import { fetch } from '../utils/mockFetch';
import { APP_CONSTANTS } from '../config/constants';
import { THEME } from '../config/theme';
import { useWebSocket } from '../hooks/useWebSocket';
import { useScanner } from '../hooks/useScanner';
import VideoPlayer from './VideoPlayer';
import ProductDisplay from './Product/ProductDisplay';

const ReaderScreen = ({ deviceId, onResetDevice, onResetServer }) => {
  const [deviceName, setDeviceName] = useState('');
  const [videos, setVideos] = useState([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // States
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [animStage, setAnimStage] = useState('idle');
  const [showDebugMenu, setShowDebugMenu] = useState(false);
  const [showVersion, setShowVersion] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  // Toast Visibility State (Persisted)
  const [showReadyToast, setShowReadyToast] = useState(() => {
    const saved = localStorage.getItem('showReadyToast');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Admin Menu State
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const clickTimeoutRef = useRef(null);

  useEffect(() => {
    if (adminClickCount > 0 && adminClickCount < 10) {
      console.log(`Admin Menu: ${adminClickCount} clicks`);
    }
  }, [adminClickCount]);

  // Refs
  const videoRef = useRef(null);
  const seqTimeoutRef = useRef(null);
  const authTokenRef = useRef(null);
  const [authToken, setAuthToken] = useState(null);

  // Environment
  const EXT_API_URL = import.meta.env.VITE_EXT_API_URL;
  const EXT_API_USER = import.meta.env.VITE_EXT_API_USER;
  const EXT_API_PASS = import.meta.env.VITE_EXT_API_PASS;
  const SUCURSAL = import.meta.env.VITE_SUCURSAL || '1';

  useEffect(() => { authTokenRef.current = authToken; }, [authToken]);

  // Login Logic
  const performLogin = useCallback(async () => {
    if (!EXT_API_URL) return;
    try {
      const res = await fetch(`${EXT_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: EXT_API_USER, password: EXT_API_PASS })
      });
      if (res.ok) {
        const data = await res.json();
        setAuthToken(data.access_token || data.token);
      }
    } catch (e) { console.error("Login Error:", e); }
  }, [EXT_API_URL, EXT_API_USER, EXT_API_PASS]);

  useEffect(() => { performLogin(); }, [performLogin]);

  // Video Fetching
  const fetchVideos = useCallback(() => {
    // For Demo Mode, we disable video playback to show the Test Menu directly
    setVideos([]);
    /*
    fetch(`${getApiUrl()}/api/media`)
      .then(res => res.json())
      .then(data => {
        setVideos(prev => {
          if (prev.length !== data.length) return data;
          const isSame = prev.every((v, i) => v.id === data[i].id && v.filename === data[i].filename);
          return isSame ? prev : data;
        });
      })
      .catch(err => console.error("Error fetching videos:", err));
      */
  }, []);

  useEffect(() => {
    fetchVideos();
    const poll = setInterval(fetchVideos, APP_CONSTANTS.CONNECTIVITY.VIDEO_POLLING_INTERVAL);
    return () => clearInterval(poll);
  }, [fetchVideos]);

  // WebSocket Hook
  const { connected, sendMessage } = useWebSocket(getWsUrl(deviceId), deviceId, (m) => {
    if (m.type === 'refresh_media' || m.type === 'update') fetchVideos();
  });

  // Token Auto-Refresh (Every 7 hours = 25200000 ms)
  useEffect(() => {
    const REFRESH_INTERVAL = 7 * 60 * 60 * 1000;
    const interval = setInterval(() => {
      console.log("Auto-refreshing Auth Token...");
      performLogin();
    }, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [performLogin]);

  // Animation Sequence
  const startAnimationSequence = useCallback((duration) => {
    setAnimStage('falling');
    if (seqTimeoutRef.current) clearTimeout(seqTimeoutRef.current);

    // T+delay: Pause Video, Drop Price ('impact')
    // If we have no videos (Demo Mode), we want instant feedback (~500ms), otherwise wait for belt travel (~3000ms)
    const fallingDuration = videos.length === 0 ? 500 : APP_CONSTANTS.DURATION.NORMAL;

    seqTimeoutRef.current = setTimeout(() => {
      videoRef.current?.pause();
      setAnimStage('impact');

      // Wait for 'duration' ms: Slide Out ('exit')
      seqTimeoutRef.current = setTimeout(() => {
        setAnimStage('exit');
        videoRef.current?.play();

        // Reset ('idle')
        seqTimeoutRef.current = setTimeout(() => {
          setProduct(null);
          setAnimStage('idle');
        }, 500);
      }, duration);
    }, fallingDuration);
  }, []);

  // Scan Handler
  const handleBarcodeScan = useCallback((barcode) => {
    setShowDebugMenu(false);
    console.log("Scanned:", barcode);
    setLoading(true);
    setProduct(null);
    setAnimStage('idle');
    setErrorMsg('');

    if (!authTokenRef.current) {
      console.warn("No Auth Token. Retrying login...");
      performLogin();
      // Proceeding might fail if token is strictly required immediately, 
      // but fetch might handle it if performLogin updates ref quickly enough? 
      // Unlikely. But request will fail and retry logic could be added if needed.
    }

    let currentSucursal = SUCURSAL;
    if (deviceName) {
      if (deviceName.toLowerCase().includes('peron')) currentSucursal = '1';
      else if (deviceName.toLowerCase().includes('tucuman')) currentSucursal = '2';
    }

    const queryParams = new URLSearchParams({ ean: barcode, sucursal: currentSucursal });
    fetch(`${EXT_API_URL}/api/proxy/demguard/lector/consulta?${queryParams}`, {
      method: 'GET',
      headers: { 'accept': 'application/json', 'Authorization': `Bearer ${authTokenRef.current}` }
    })
      .then(async res => {
        if (!res.ok) {
          let errorText = `Error ${res.status}`;
          switch (res.status) {
            case 400: errorText = "Código inválido o mal formado"; break;
            case 401: errorText = "Error de Autorización (Token vencido)"; break;
            case 403: errorText = "Acceso Denegado (Permisos insuficientes)"; break;
            case 404: errorText = "Producto no encontrado"; break;
            case 408: errorText = "Tiempo de espera agotado"; break;
            case 500: errorText = "Error Interno del Servidor"; break;
            case 502: errorText = "Bad Gateway (Error de proxy)"; break;
            case 503: errorText = "Servidor no disponible"; break;
            default: errorText = `Error inesperado (${res.status})`;
          }

          // Broadcast Error Event immediately
          sendMessage({
            type: 'scan_event',
            barcode: barcode,
            product: { error: errorText },
            device_name: deviceName || 'Reader'
          });
          throw new Error(errorText);
        }
        return res.json();
      })
      .then(data => {
        const mapped = {
          descripcion: data.Descripcion,
          precio: data.precio,
          tipo_accion: data.tipoaccion,
          accion: data.accion,
          preciosinimpuestos: data.preciosinimpuestos,
          cajacerrada: data.cajacerrada
        };
        setProduct(mapped);

        // Broadcast Scan Event
        sendMessage({
          type: 'scan_event',
          barcode: barcode,
          product: mapped,
          device_name: deviceName || 'Reader'
        });

        let duration = APP_CONSTANTS.DURATION.NORMAL;
        if (mapped.tipo_accion === 'PROMO' || mapped.tipo_accion === 'OFERTA') duration = APP_CONSTANTS.DURATION.OFFER;
        if (mapped.tipo_accion === 'PQUIEBRE') duration = APP_CONSTANTS.DURATION.BULK;
        if (mapped.cajacerrada > 1) duration = APP_CONSTANTS.DURATION.BOX;

        startAnimationSequence(duration);
      })
      .catch(e => {
        console.error(e);
        const msg = e.message || "Error desconocido";

        // Network errors (fetch failed entirely) won't have the "Error XYZ" format from above usually,
        // unless we threw it. If it's a raw network error:
        if (!msg.includes('Código') && !msg.includes('Error') && !msg.includes('Producto')) {
          sendMessage({
            type: 'scan_event',
            barcode: barcode,
            product: { error: `Error de Conexión: ${msg}` },
            device_name: deviceName || 'Reader'
          });
        }

        // Show the specific error on the Reader screen too (strip "API Error: " if present)
        setErrorMsg(msg.replace('API Error: ', ''));
        setTimeout(() => setErrorMsg(''), 4000);
      })
      .finally(() => setLoading(false));

  }, [EXT_API_URL, SUCURSAL, deviceName, performLogin, startAnimationSequence, sendMessage]);

  // Use Scanner Hook
  useScanner(handleBarcodeScan);

  // Shortcuts Listener (F1, Ctrl+P etc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F1') { e.preventDefault(); setShowInfo(p => !p); return; }

      if (e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault(); window.location.reload(); return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.reload(); return;
      }
      if (e.altKey && e.key === 'F4') {
        e.preventDefault(); window.close(); return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'v') {
        e.preventDefault(); setShowVersion(p => !p); return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'p') {
        e.preventDefault(); setShowDebugMenu(p => !p); return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setShowReadyToast(p => {
          const n = !p;
          localStorage.setItem('showReadyToast', JSON.stringify(n));
          return n;
        });
        return;
      }
      // Block specific F keys
      if (['F3', 'F4', 'F5', 'F6', 'F7'].includes(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);


  // Debug Menu Handler
  const handleDebugSelect = (type) => {
    setShowDebugMenu(false);
    let mockProduct = null;
    switch (type) {
      case 'NORMAL':
        mockProduct = { descripcion: "PRODUCTO DE PRUEBA NORMAL 500g", precio: 1250.00, tipo_accion: "NORMAL" };
        break;
      case 'PROMO':
        mockProduct = {
          descripcion: "PACK PROMO TESTING", precio: 850.00, tipo_accion: "PROMO",
          accion: [{ cantidad: 2, precio: 1500 }]
        };
        break;
      case 'OFERTA':
        mockProduct = {
          descripcion: "SUPER OFERTA LIMITADA", precio: 5000.00, tipo_accion: "OFERTA",
          accion: [{ cantidad: 1, precio: 3999 }]
        };
        break;
      case 'PQUIEBRE':
        mockProduct = {
          descripcion: "MAYORISTA BULK ITEM", precio: 200.00, tipo_accion: "PQUIEBRE",
          accion: [{ cantidad: 6, precio: 180 }, { cantidad: 12, precio: 160 }]
        };
        break;
      case 'CAJA_CERRADA':
        mockProduct = {
          descripcion: "PRODUCTO CAJA CERRADA", precio: 15728.99, tipo_accion: "NORMAL",
          cajacerrada: 12
        };
        break;
    }

    if (mockProduct) {
      setProduct(mockProduct);
      let duration = APP_CONSTANTS.DURATION.NORMAL;
      if (type === 'OFERTA' || type === 'PROMO') duration = APP_CONSTANTS.DURATION.OFFER;
      if (type === 'PQUIEBRE') duration = APP_CONSTANTS.DURATION.BULK;
      if (type === 'CAJA_CERRADA') duration = APP_CONSTANTS.DURATION.BOX;
      startAnimationSequence(duration);
    }
  }

  // Admin Menu Logic
  const handleStatusClick = () => {
    setAdminClickCount(prev => {
      const newCount = prev + 1;
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);

      clickTimeoutRef.current = setTimeout(() => {
        setAdminClickCount(0);
      }, 2000); // Reset after 2 seconds of inactivity

      if (newCount >= 10) {
        setShowAdminMenu(true);
        setAdminClickCount(0);
        return 0;
      }
      return newCount;
    });
  };

  const handleAdminAction = (action) => {
    switch (action) {
      case 'PRUEBAS':
        setShowAdminMenu(false);
        setShowDebugMenu(true);
        break;
      case 'FULLSCREEN':
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(e => console.log(e));
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
        }
        setShowAdminMenu(false);
        break;
      case 'CLOSE':
        window.close();
        break;
      case 'RESET_DEVICE':
        onResetDevice && onResetDevice();
        setShowAdminMenu(false);
        break;
      case 'RESET_SERVER':
        onResetServer && onResetServer();
        setShowAdminMenu(false);
        break;
      default:
        setShowAdminMenu(false);
    }
  };

  // Focus Enforcement (Interval)
  useEffect(() => {
    const i = setInterval(() => { if (!document.hasFocus()) window.focus(); }, APP_CONSTANTS.SYSTEM.FOCUS_CHECK_INTERVAL);
    const onBlur = () => setTimeout(() => { window.focus(); document.body.click(); }, 50);
    window.addEventListener('blur', onBlur);
    return () => { clearInterval(i); window.removeEventListener('blur', onBlur); }
  }, []);

  // Device Name Fetch
  useEffect(() => {
    fetch(`${getApiUrl()}/api/devices/`).then(r => r.json()).then(ds => {
      const d = ds.find(x => x.id === deviceId);
      if (d) setDeviceName(d.name);
    }).catch(console.error);
  }, [deviceId]);

  // Video End Handler
  const handleVideoEnd = useCallback(() => {
    setCurrentVideoIndex(p => (p + 1) % videos.length);
  }, [videos.length]);

  // 1. Periodic Page Reload (Memory Reset) - Every 60 minutes
  useEffect(() => {
    const checkReload = async () => {
      if (animStage === 'idle' && !product) {
        console.log("Scheduled memory reset: Checking API connectivity...");
        try {
          const res = await fetch(`${getApiUrl()}/`);
          if (res.ok) {
            console.log("API is online. Performing scheduled reload.");
            setTimeout(() => window.location.reload(), 2000);
          } else { throw new Error("API non-OK"); }
        } catch (e) {
          console.warn("API unreachable. Skipping reload.", e);
          setTimeout(checkReload, APP_CONSTANTS.CONNECTIVITY.API_CHECK_INTERVAL);
        }
      } else {
        setTimeout(checkReload, 60000); // Retry in 1m if busy
      }
    };
    const timer = setTimeout(checkReload, APP_CONSTANTS.SYSTEM.RELOAD_INTERVAL);
    return () => clearTimeout(timer);
  }, [animStage, product]);


  const debugBtnStyle = {
    padding: '1.5rem 2rem', fontSize: '1.2rem', fontWeight: 'bold',
    background: THEME.COLORS.BLUE, color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer'
  };

  const spinnerStyle = {
    width: '60px', height: '60px',
    border: '6px solid rgba(255, 255, 255, 0.2)', borderTop: `6px solid ${THEME.COLORS.RED}`, borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <VideoPlayer
          ref={videoRef}
          videos={videos}
          currentIndex={currentVideoIndex}
          onVideoEnd={handleVideoEnd}
          isAnimating={animStage !== 'idle'}
          animStage={animStage}
          fallbackContent={
            <div style={{
              width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
              filter: (animStage !== 'idle' && animStage !== 'falling' && product) ? 'blur(10px)' : 'none',
              transition: 'filter 0.3s ease'
            }}>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', zIndex: 0 }} />
              <h1 style={{ color: 'white', fontSize: '3rem', zIndex: 1, marginBottom: '20px' }}>{deviceName || 'Lector Demo'}</h1>
              <p style={{ color: 'white', opacity: 0.8, zIndex: 1, marginBottom: '40px' }}>{authToken ? "Modo Prueba" : "Conectando..."}</p>

              {/* Controles de Prueba */}
              <div style={{ zIndex: 10, background: 'rgba(255,255,255,0.1)', padding: '20px', borderRadius: '16px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <h3 style={{ color: 'white', marginBottom: '15px' }}>Menú de Pruebas</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button onClick={() => handleBarcodeScan('123456')} style={{ padding: '10px', borderRadius: '8px', border: 'none', background: '#e11d48', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                    Simular Coca Cola (Oferta)
                  </button>
                  {/* Button Removed as requested */}
                  <button onClick={() => handleBarcodeScan('888888')} style={{ padding: '10px', borderRadius: '8px', border: 'none', background: '#059669', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                    Simular Arroz (Normal)
                  </button>
                  <button onClick={() => handleBarcodeScan('999999')} style={{ padding: '10px', borderRadius: '8px', border: 'none', background: '#7c3aed', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
                    Simular Vino (Quiebre)
                  </button>
                </div>
              </div>

              {/* Boton Volver */}
              <button
                onClick={() => window.location.hash = '#/'} // Usar hash para navegar al landing
                style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 100, padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.5)', color: 'white', cursor: 'pointer' }}
              >
                ⬅ Volver al Menú
              </button>
            </div>
          }
        />
      </div>

      {/* Loading Overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: THEME.BACKGROUNDS.OVERLAY, backdropFilter: 'blur(5px)',
        display: loading ? 'flex' : 'none',
        justifyContent: 'center', alignItems: 'center', zIndex: 30
      }}>
        <div style={spinnerStyle}></div>
        <h2 style={{ color: 'white', marginTop: '1rem' }}>Consultando...</h2>
      </div>

      {/* Ready Toast - REMOVED or Hidden during scan */}
      {
        (!loading && !errorMsg && animStage === 'idle' && showReadyToast) && (
          <div className="pulse-toast" style={{
            position: 'absolute', top: '2rem', left: '50%', transform: 'translateX(-50%)',
            background: THEME.BACKGROUNDS.TOAST_GREEN,
            color: 'white', padding: '0.8rem 2rem', borderRadius: '50px',
            fontWeight: 'bold', fontSize: '1.2rem',
            boxShadow: `0 4px 15px ${THEME.BACKGROUNDS.TOAST_GREEN.replace('0.9)', '0.4)')}`,
            zIndex: 40, pointerEvents: 'none'
          }}>
            Listo para escanear
          </div>
        )
      }

      {/* Error Overlay */}
      {
        errorMsg && (
          <div style={{
            position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)',
            background: THEME.BACKGROUNDS.ERROR_RED, color: 'white', padding: '1rem 2rem',
            borderRadius: '50px', zIndex: 40, fontWeight: 'bold'
          }}>
            {errorMsg}
          </div>
        )
      }

      {/* Product Display - CENTERED */}
      {/* Product Display - CENTERED with Flexbox to avoid transform conflict with animation */}
      <div
        style={{
          position: 'absolute', inset: 0,
          display: (product && animStage !== 'idle' && animStage !== 'falling') ? 'flex' : 'none',
          justifyContent: 'center', alignItems: 'center',
          zIndex: 200, pointerEvents: 'none'
        }}
      >
        <div className={animStage === 'impact' ? 'drop-in' : (animStage === 'exit' ? 'slide-out' : 'hidden')}>
          <ProductDisplay product={product} />
        </div>
      </div>

      {/* Status Dot */}
      <div
        onClick={handleStatusClick}
        style={{
          position: 'absolute', top: '1rem', right: '1rem', fontSize: '0.8rem',
          cursor: 'pointer', userSelect: 'none', zIndex: 50
        }}
      >
        {connected ? '🟢' : '🔴'}
      </div>

      {/* Admin Menu */}
      {
        showAdminMenu && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'rgba(0,0,0,0.95)', zIndex: 400,
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white'
          }}>
            <h2 style={{ marginBottom: '2rem', fontSize: '2.5rem', color: THEME.COLORS.BLUE }}>Menú Administrador</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '300px' }}>
              <button onClick={() => handleAdminAction('PRUEBAS')} style={debugBtnStyle}>🧪 Pruebas</button>
              <button onClick={() => handleAdminAction('FULLSCREEN')} style={debugBtnStyle}>📺 Full Screen</button>
              <button onClick={() => handleAdminAction('CLOSE')} style={{ ...debugBtnStyle, background: THEME.COLORS.RED }}>❌ Cerrar App</button>
              <button onClick={() => handleAdminAction('RESET_DEVICE')} style={{ ...debugBtnStyle, background: THEME.COLORS.YELLOW, color: 'black' }}>🔄 Reset Dispositivo</button>
              <button onClick={() => handleAdminAction('RESET_SERVER')} style={debugBtnStyle}>🔌 Reset Server</button>
              <button onClick={() => setShowAdminMenu(false)} style={{ ...debugBtnStyle, background: '#666', marginTop: '1rem' }}>Volver</button>
            </div>
          </div>
        )
      }

      {/* Debug Menu */}
      {
        showDebugMenu && (
          <div style={{
            position: 'absolute', inset: 0,
            background: THEME.BACKGROUNDS.DEBUG, zIndex: 100,
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white'
          }}>
            <h2 style={{ marginBottom: '2rem', fontSize: '2rem' }}>Modo Pruebas (Ctrl+P para cerrar)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button onClick={() => handleDebugSelect('NORMAL')} style={debugBtnStyle}>Normal</button>
              <button onClick={() => handleDebugSelect('PROMO')} style={debugBtnStyle}>Promo</button>
              <button onClick={() => handleDebugSelect('OFERTA')} style={debugBtnStyle}>Oferta</button>
              <button onClick={() => handleDebugSelect('PQUIEBRE')} style={debugBtnStyle}>Mayorista</button>
              <button onClick={() => handleDebugSelect('CAJA_CERRADA')} style={debugBtnStyle}>Caja Cerrada</button>
            </div>
          </div>
        )
      }

      {/* Info Overlay */}
      {
        showInfo && (
          <div style={{
            position: 'absolute', inset: 0,
            background: THEME.BACKGROUNDS.DEBUG, zIndex: 300,
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white'
          }}>
            <h2 style={{ marginBottom: '2rem', fontSize: '2.5rem', borderBottom: `2px solid ${THEME.COLORS.RED}`, paddingBottom: '0.5rem' }}>
              Atajos de Teclado
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '1rem 2rem', fontSize: '1.2rem', textAlign: 'left' }}>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>F1</div><div>Ayuda</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Ctrl + R</div><div>Recargar App</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Ctrl + D</div><div>Reset Caché</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Alt + F4</div><div>Salir</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Ctrl + V</div><div>Versión</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Ctrl + P</div><div>Pruebas</div>
              <div style={{ fontWeight: 'bold', color: THEME.COLORS.YELLOW }}>Ctrl + E</div><div>Toggle Toast</div>
            </div>
          </div>
        )
      }

      {/* Version Overlay */}
      {
        showVersion && (
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.9)', padding: '2rem', borderRadius: '20px',
            border: '2px solid white', color: 'white', zIndex: 200, textAlign: 'center'
          }}>
            <h2 style={{ fontSize: '3rem', margin: 0 }}>v{__APP_VERSION__}</h2>
            <p style={{ opacity: 0.7, marginTop: '1rem' }}>App Lectores</p>
          </div>
        )
      }

      <style>{`
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .drop-in { animation: dropBounce 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
            @keyframes dropBounce {
                0% { transform: translateY(-100vh); opacity: 1; }
                70% { transform: translateY(0); opacity: 1; }
                85% { transform: translateY(0px); opacity: 1; }
                100% { transform: translateY(0); opacity: 1; }
            }
            .slide-out { animation: slideRight 0.5s ease-in forwards; }
            @keyframes slideRight {
                0% { transform: translateX(0); opacity: 1; }
                100% { transform: translateX(100vw); opacity: 1; }
            }
            .hidden { display: none !important; }
            @keyframes pulse {
                0% { opacity: 1; transform: translateX(-50%) scale(1); }
                50% { opacity: 0.6; transform: translateX(-50%) scale(0.98); }
                100% { opacity: 1; transform: translateX(-50%) scale(1); }
            }
            .pulse-toast { animation: pulse 2s infinite ease-in-out; }
         `}</style>
    </div >
  );
};

export default ReaderScreen;
