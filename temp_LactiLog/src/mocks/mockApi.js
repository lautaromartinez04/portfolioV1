import { users, clients, transports, analysis } from './mockData';

// Simula un retardo de red
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockFetch = async (url, options = {}) => {
    await delay(300); // 300ms de latencia simulada

    const method = options.method || 'GET';
    let body = null;
    if (options.body) {
        if (typeof options.body === 'string') {
            try {
                body = JSON.parse(options.body);
            } catch (e) {
                body = options.body; // Leave as string if not JSON
            }
        } else {
            body = options.body;
        }
    }

    //console.log(`[MOCK API] ${method} ${url}`, body);

    // Helpers de respuesta
    const jsonResponse = (data, status = 200) => {
        return Promise.resolve({
            ok: status >= 200 && status < 300,
            status,
            json: () => Promise.resolve(data),
            text: () => Promise.resolve(JSON.stringify(data)),
            headers: new Headers({ 'content-type': 'application/json' })
        });
    };

    const errorResponse = (message, status = 400) => {
        return Promise.resolve({
            ok: false,
            status,
            json: () => Promise.resolve({ detail: message }),
            text: () => Promise.resolve(JSON.stringify({ detail: message }))
        });
    };

    try {
        // --- RUTAS DE AUTENTICACION ---

        // /ping
        if (url.includes('/ping')) {
            return jsonResponse({ ping: "pong" });
        }

        // /token
        if (url.includes('/token') && method === 'POST') {
            // El body en la app real es URLSearchParams, pero aquí lo simplificamos o lo parseamos si viene como string
            // En auth.js se envía como JSON {user, password} en renewToken
            // En LoginScreen se envía URLSearchParams

            let username, password;
            if (options.body instanceof URLSearchParams) {
                username = options.body.get('username');
                password = options.body.get('password');
            } else if (typeof options.body === 'string') {
                // Intentar detectar si es JSON o form-encoded
                if (options.body.startsWith('{')) {
                    const b = JSON.parse(options.body);
                    username = b.user || b.username;
                    password = b.password;
                } else {
                    const params = new URLSearchParams(options.body);
                    username = params.get('username');
                    password = params.get('password');
                }
            } else if (body) {
                username = body.username || body.user;
                password = body.password;
            }

            const user = users.find(u => u.EMAIL.toLowerCase() === username?.toLowerCase() && u.PASSWORD === password);

            if (user) {
                return jsonResponse({ access_token: "mock-token-123", token_type: "bearer" });
            } else {
                return errorResponse("Credenciales inválidas", 401);
            }
        }

        // --- RUTAS DE USUARIOS ---

        // GET /usuarios (lista todos)
        if (url.includes('/usuarios') && method === 'GET' && !url.match(/\/usuarios\/\d+/)) {
            return jsonResponse(users);
        }

        // GET /usuarios/:id
        const userMatch = url.match(/\/usuarios\/(\d+)/);
        if (userMatch && method === 'GET') {
            const id = parseInt(userMatch[1]);
            const user = users.find(u => u.USUARIOID === id);
            return user ? jsonResponse(user) : errorResponse("Usuario no encontrado", 404);
        }

        // --- RUTAS DE ANALISIS ---

        // GET /analisis/ (con filtros skip/limit)
        if (url.includes('/analisis/') && method === 'GET' && !url.match(/\/analisis\/\d+/)) {
            // Ignoramos la paginación para el demo o la implementamos básica
            return jsonResponse(analysis);
        }

        // GET /analisis/:id
        const analisisMatch = url.match(/\/analisis\/(\d+)/);
        if (analisisMatch && method === 'GET') {
            const id = parseInt(analisisMatch[1]);
            const item = analysis.find(a => a.ANALISISID === id);
            return item ? jsonResponse(item) : errorResponse("Análisis no encontrado", 404);
        }

        // PUT /analisis/:id
        if (analisisMatch && method === 'PUT') {
            const id = parseInt(analisisMatch[1]);
            const index = analysis.findIndex(a => a.ANALISISID === id);
            if (index !== -1) {
                analysis[index] = { ...analysis[index], ...body };
                return jsonResponse(analysis[index]);
            }
            return errorResponse("Análisis no encontrado", 404);
        }

        // PATCH /analisis/:id/verificar_anomalia
        if (url.includes('/verificar_anomalia') && method === 'PATCH') {
            const id = parseInt(url.split('/analisis/')[1].split('/')[0]);
            const item = analysis.find(a => a.ANALISISID === id);
            if (item) {
                item.ANOMALIA_VERIFICADA = true;
                item.ANOMALIA_OBSERVACION = body.ANOMALIA_OBSERVACION || item.ANOMALIA_OBSERVACION;
                return jsonResponse({ message: "Verificado" });
            }
        }

        // PATCH /analisis/:id/cerrar
        if (url.includes('/cerrar') && method === 'PATCH') {
            const id = parseInt(url.split('/analisis/')[1].split('/')[0]);
            const item = analysis.find(a => a.ANALISISID === id);
            if (item) {
                item.CERRADO = true;
                return jsonResponse({ message: "Cerrado" });
            }
        }

        // PATCH /analisis/:id/reabrir
        if (url.includes('/reabrir') && method === 'PATCH') {
            const id = parseInt(url.split('/analisis/')[1].split('/')[0]);
            const item = analysis.find(a => a.ANALISISID === id);
            if (item) {
                item.CERRADO = false;
                return jsonResponse({ message: "Reabierto" });
            }
        }

        // --- RUTAS DE TRANSPORTE ---

        // GET /transporte/ (List with basic filtering/sorting logic if needed, simplified for demo)
        if (url.includes('/transporte/') && method === 'GET' && !url.match(/\/transporte\/\d+/)) {
            // Simplified: return all transports. In a real app we would parse skip/limit
            return jsonResponse(transports);
        }

        const transporteMatch = url.match(/\/transporte\/(\d+)/);

        // GET /transporte/:id
        if (transporteMatch && method === 'GET') {
            const id = parseInt(transporteMatch[1]);
            const item = transports.find(t => t.TRANSPORTEID === id);
            return item ? jsonResponse(item) : errorResponse("Transporte no encontrado", 404);
        }

        // POST /transporte
        if (url.includes('/transporte') && method === 'POST') {
            const newId = transports.length > 0 ? Math.max(...transports.map(t => t.TRANSPORTEID)) + 1 : 501;
            const newTransporte = {
                TRANSPORTEID: newId,
                ...body,
                CERRADO: false,
                ANOMALIA: false,
                DECOMISO: false,
                VERSION: 1
            };
            // Mock Anomaly detection logic (random or based on simple rule like Temp > 5)
            if (newTransporte.TEMPERATURA > 5) {
                newTransporte.ANOMALIA = true;
                newTransporte.ANOMALIA_OBSERVACION = "Temperatura elevada detectada autom.";
                newTransporte.ANOMALIA_VERIFICADA = false;
            }

            transports.push(newTransporte);
            return jsonResponse(newTransporte, 201);
        }

        // PUT /transporte/:id
        if (transporteMatch && method === 'PUT') {
            const id = parseInt(transporteMatch[1]);
            const index = transports.findIndex(t => t.TRANSPORTEID === id);
            if (index !== -1) {
                transports[index] = { ...transports[index], ...body };
                return jsonResponse(transports[index]);
            }
            return errorResponse("Transporte no encontrado", 404);
        }

        // DELETE /transporte/:id
        if (transporteMatch && method === 'DELETE') {
            const id = parseInt(transporteMatch[1]);
            const index = transports.findIndex(t => t.TRANSPORTEID === id);
            if (index !== -1) {
                transports.splice(index, 1);
                return jsonResponse({ message: "Eliminado" });
            }
            return errorResponse("Transporte no encontrado", 404);
        }

        // PATCH /transporte/:id/decomiso
        if (url.includes('/decomiso') && method === 'PATCH') {
            const id = parseInt(url.split('/transporte/')[1].split('/')[0]);
            const item = transports.find(t => t.TRANSPORTEID === id);
            if (item) {
                item.DECOMISO = true;
                item.DECOMISO_OBSERVACION = body.DECOMISO_OBSERVACION;
                item.CERRADO = true; // Usually decommissioning closes it
                return jsonResponse({ message: "Decomisado" });
            }
        }

        // PATCH /transporte/:id/cerrar
        if (url.includes('/cerrar') && method === 'PATCH') {
            const id = parseInt(url.split('/transporte/')[1].split('/')[0]);
            const item = transports.find(t => t.TRANSPORTEID === id);
            if (item) {
                item.CERRADO = true;
                return jsonResponse({ message: "Cerrado" });
            }
        }

        // PATCH /transporte/:id/reabrir
        if (url.includes('/reabrir') && method === 'PATCH') {
            const id = parseInt(url.split('/transporte/')[1].split('/')[0]);
            const item = transports.find(t => t.TRANSPORTEID === id);
            if (item) {
                item.CERRADO = false;
                return jsonResponse({ message: "Reabierto" });
            }
        }

        // --- RUTAS DE CLIENTES ---
        if (url.includes('/clientes') && method === 'GET') {
            return jsonResponse(clients);
        }

        // Fallback
        console.warn(`[MOCK API] Ruta no manejada: ${method} ${url}`);
        return errorResponse("Ruta no encontrada en Mock API", 404);

    } catch (error) {
        console.error("[MOCK API] Error interno:", error);
        return errorResponse("Error interno del servidor simulado", 500);
    }
};
