export const customFetch = async (url, options = {}) => {
    console.log('[MockFetch]', url);

    // Helper to simulate delay
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    await delay(300);

    // Auth Login
    if (url.includes('/auth/login')) {
        return new Response(JSON.stringify({
            access_token: "mock_token_12345",
            token_type: "bearer"
        }), { status: 200, statusText: "OK" });
    }

    // Scans History (Admin Dashboard)
    if (url.includes('/api/scans/history')) {
        const history = Array.from({ length: 10 }).map((_, i) => ({
            id: 1000 - i,
            timestamp: new Date(Date.now() - i * 60000).toISOString(),
            barcode: (123456 + i).toString(),
            device_name: i % 2 === 0 ? "Lector Pasillo" : "Lector Caja",
            product_json: JSON.stringify({
                descripcion: `PRODUCTO HISTÓRICO ${i}`,
                precio: 100 * (i + 1),
                tipo_accion: "NORMAL"
            })
        }));
        return new Response(JSON.stringify(history), { status: 200, statusText: "OK" });
    }

    // Devices List
    if (url.includes('/api/devices')) {
        return new Response(JSON.stringify([
            { id: "1", name: "Lector Caja Principal", ip_address: "192.168.1.10", is_online: true },
            { id: "2", name: "Lector Depósito (OFFLINE)", ip_address: "192.168.1.11", is_online: false }
        ]), { status: 200, statusText: "OK" });
    }

    // Media List active_only check
    // The app calls /api/media?active_only=false for list
    if (url.includes('/api/media')) {
        if (url.includes('stream')) {
            // Continue to stream logic
        } else {
            return new Response(JSON.stringify([
                { id: 1, filename: "promo-verano.mp4", is_active: true },
                { id: 2, filename: "oferta-vencida.mp4", is_active: false }
            ]), { status: 200, statusText: "OK" });
        }
    }

    // Media Stream (Video)
    if (url.includes('/api/media/stream')) {
        // Redirect to a local video in public folder
        // For now, we return a fetch to a local asset if possible, or just a 404 to trigger fallback
        // But VideoPlayer needs a blob.
        // We can fetch the local 'video-lectores.mp4' (which is used for scan animation) as a fallback
        return window.fetch('video-lectores.mp4');
    }

    // Connectivity Check
    if (url.endsWith('8000/') || url.endsWith('/api/')) {
        return new Response("OK", { status: 200, statusText: "OK" });
    }

    // Product Scan (lector/consulta)
    if (url.includes('lector/consulta')) {
        // Extract EAN if possible
        const urlObj = new URL(url.startsWith('http') ? url : `http://dummy${url}`);
        const ean = urlObj.searchParams.get('ean');

        let mockProduct = {
            Descripcion: "Producto Desconocido",
            precio: 100.00,
            tipoaccion: "NORMAL",
            accion: [],
            preciosinimpuestos: 80,
            cajacerrada: 1
        };

        if (ean === '123456') {
            mockProduct = {
                Descripcion: "COCA COLA 2.25L (DEMO)",
                precio: 2500.00,
                tipoaccion: "OFERTA",
                accion: [{ cantidad: 1, precio: 2200 }],
                preciosinimpuestos: 2000,
                cajacerrada: 1
            };
        } else if (ean === '111222') {
            mockProduct = {
                Descripcion: "GALLETITAS OREO (DEMO)",
                precio: 1200.00,
                tipoaccion: "PROMO",
                accion: [{ cantidad: 2, precio: 1000 }],
                preciosinimpuestos: 900,
                cajacerrada: 1
            };
        } else if (ean === '888888') {
            mockProduct = {
                Descripcion: "ARROZ GALLO ORO (DEMO)",
                precio: 890.00,
                tipoaccion: "NORMAL",
                accion: [],
                preciosinimpuestos: 700,
                cajacerrada: 1
            };
        } else if (ean === '999999') {
            mockProduct = {
                Descripcion: "VINO RUTINI CS (DEMO)",
                precio: 15500.00,
                tipoaccion: "PQUIEBRE",
                accion: [{ cantidad: 6, precio: 14000 }],
                preciosinimpuestos: 12000,
                cajacerrada: 1
            };
        } else {
            mockProduct.Descripcion = `PRODUCTO DE PRUEBA ${ean}`;
        }

        return new Response(JSON.stringify(mockProduct), { status: 200, statusText: "OK" });
    }

    // If it's a local asset request (doesn't start with http or uses localhost/port from config)
    // We might want to pass it through to real fetch if it's meant to be local
    // But logic in app uses absolute URLs mostly.

    // Default fallback
    console.warn('[MockFetch] Unhandled URL, returning 404:', url);
    return new Response(null, { status: 404, statusText: "Not Found" });
};

// Export as 'fetch' to easily shadow global fetch
export const fetch = (url, options) => customFetch(url, options);
