import { MOCK_DATA } from './mockData';

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.0.25:8000";

let _authToken = null;
let _apiKey = null;
let _basicUser = null;
let _basicPass = null;

// --- IN-MEMORY DATABASE ---
const DB = {
  unidades: JSON.parse(JSON.stringify(MOCK_DATA.unidades)),
  usuarios: JSON.parse(JSON.stringify(MOCK_DATA.usuarios)),
  postulaciones: JSON.parse(JSON.stringify(MOCK_DATA.postulaciones)),

  nextId: (collection) => {
    // Safe max id finder for number IDs
    const max = collection.reduce((acc, item) => (typeof item.id === 'number' ? Math.max(acc, item.id) : acc), 0);
    return max + 1;
  }
};

// Start Helper to build फ्लैट list of puestos from units
const getFlatPuestos = () => {
  let all = [];
  DB.unidades.forEach(u => {
    if (u.puestos) all = all.concat(u.puestos);
  });
  return all;
};

// --- AUTH HELPERS ---
export function setAuthToken(token) { _authToken = token || null; }
export function setApiKey(key) { _apiKey = key || null; }
export function setBasicAuth(user, pass) { _basicUser = user || null; _basicPass = pass || null; }

function applyAuthHeaders(h, opts) {
  const { auth = true, basic = false, apiKey = false } = opts || {};
  if (apiKey) {
    const keyVal = typeof apiKey === "string" ? apiKey : _apiKey;
    if (keyVal) h.set("X-API-Key", keyVal);
  }
  if (basic) {
    let user = _basicUser; let pass = _basicPass;
    if (typeof basic === "object" && basic !== null) {
      if (basic.user) user = basic.user;
      if (basic.pass) pass = basic.pass;
    }
    if (user && pass) {
      const token = btoa(`${user}:${pass}`);
      h.set("Authorization", `Basic ${token}`);
      return;
    }
  }
  if (auth && _authToken) {
    h.set("Authorization", `Bearer ${_authToken}`);
  }
}

// --- MOCK HANDLERS ---
async function handleMockRequest(path, options) {
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;

  console.log(`[DEMO DB] ${method} ${path}`, body || '');
  await new Promise(r => setTimeout(r, 300)); // Latency

  // 1. LOGIN
  if (path === "/usuarios/login" && method === "POST") {
    return { access_token: "demo_token_123", token_type: "bearer" };
  }
  if (path === "/usuarios/me") {
    return MOCK_DATA.user;
  }

  // 2. DASHBOARD
  if (path === "/postulaciones/counts") {
    return {
      total: DB.postulaciones.length,
      nueva: DB.postulaciones.filter(p => p.estado === 'nueva').length,
      posible: DB.postulaciones.filter(p => p.estado === 'posible').length,
      destacada: DB.postulaciones.filter(p => p.estado === 'destacada').length,
      descartada: DB.postulaciones.filter(p => p.estado === 'descartada').length,
    };
  }

  // 3. POSTULACIONES
  if (path === "/postulaciones" || path.startsWith("/postulaciones?")) {
    let results = [...DB.postulaciones];

    if (path.includes('?')) {
      const search = new URLSearchParams(path.split('?')[1]);
      const estado = search.get('estado');
      const q = search.get('q');
      const unidadId = search.get('unidad_id');
      const puestoId = search.get('puesto_id');
      const offset = parseInt(search.get('offset') || 0);
      const limit = parseInt(search.get('limit') || 100);

      if (estado) results = results.filter(p => p.estado === estado);
      if (unidadId) results = results.filter(p => p.unidad_id == unidadId);
      if (puestoId) results = results.filter(p => p.puesto_id == puestoId);
      if (q) {
        const lowerQ = q.toLowerCase();
        results = results.filter(p =>
          (p.nombre && p.nombre.toLowerCase().includes(lowerQ)) ||
          (p.apellido && p.apellido.toLowerCase().includes(lowerQ))
        );
      }

      const total = results.length;
      const sliced = results.slice(offset, offset + limit);
      return { items: sliced, total };
    }
    return results;
  }

  const postMatch = path.match(/^\/postulaciones\/(\d+)$/);
  if (postMatch && method === 'GET') {
    const id = parseInt(postMatch[1]);
    return DB.postulaciones.find(p => p.id === id) || {};
  }
  if (postMatch && method === 'DELETE') {
    const id = parseInt(postMatch[1]);
    DB.postulaciones = DB.postulaciones.filter(p => p.id !== id);
    return { success: true };
  }

  // Decidir
  const decidirMatch = path.match(/^\/postulaciones\/(\d+)\/decidir$/);
  if (decidirMatch && method === 'POST') {
    const id = parseInt(decidirMatch[1]);
    const idx = DB.postulaciones.findIndex(p => p.id === id);
    if (idx !== -1) {
      DB.postulaciones[idx] = { ...DB.postulaciones[idx], ...body };
      return DB.postulaciones[idx];
    }
  }

  // 4. UNIDADES
  if (path === "/unidades-negocio") {
    if (method === 'GET') return { items: DB.unidades, total: DB.unidades.length };
    if (method === 'POST') {
      const newItem = { id: DB.nextId(DB.unidades), ...body, puestos: [] };
      DB.unidades.unshift(newItem);
      return newItem;
    }
  }
  const unidadMatch = path.match(/^\/unidades-negocio\/(\d+)$/);
  if (unidadMatch) {
    const id = parseInt(unidadMatch[1]);
    if (method === 'GET') return DB.unidades.find(u => u.id === id);
    if (method === 'DELETE') {
      DB.unidades = DB.unidades.filter(u => u.id !== id);
      return { success: true };
    }
    if (method === 'PATCH') {
      const idx = DB.unidades.findIndex(u => u.id === id);
      if (idx !== -1) {
        DB.unidades[idx] = { ...DB.unidades[idx], ...body };
        return DB.unidades[idx];
      }
    }
  }

  // 5. PUESTOS (Usually managed via Unidades, but supporting direct CRUD)
  if (path.startsWith("/puestos")) {
    const puestosPath = path.split('?')[0];
    const search = path.includes('?') ? new URLSearchParams(path.split('?')[1]) : null;

    // GET LIST
    if (puestosPath === "/puestos" && method === 'GET') {
      let allPuestos = getFlatPuestos();
      if (search && search.get('unidad_id')) {
        const uid = parseInt(search.get('unidad_id'));
        allPuestos = allPuestos.filter(p => p.unidad_id === uid);
      }
      return allPuestos;
    }

    // CREATE
    if (puestosPath === "/puestos" && method === 'POST') {
      const newItem = { id: Math.floor(Math.random() * 9000) + 1000, ...body };
      // Find parent unit and add it
      const uIdx = DB.unidades.findIndex(u => u.id == newItem.unidad_id);
      if (uIdx !== -1) {
        if (!DB.unidades[uIdx].puestos) DB.unidades[uIdx].puestos = [];
        DB.unidades[uIdx].puestos.push(newItem);
        return newItem;
      }
      return {};
    }

    const puestoMatch = puestosPath.match(/^\/puestos\/(\d+)$/);
    if (puestoMatch) {
      const pid = parseInt(puestoMatch[1]);

      // DELETE
      if (method === 'DELETE') {
        // remove from whichever unit has it
        DB.unidades.forEach(u => {
          if (u.puestos) {
            u.puestos = u.puestos.filter(p => p.id !== pid);
          }
        });
        return { success: true };
      }
      // UPDATE
      if (method === 'PATCH' || method === 'PUT') {
        let updatedPuesto = null;
        DB.unidades.forEach(u => {
          if (u.puestos) {
            const pIdx = u.puestos.findIndex(p => p.id === pid);
            if (pIdx !== -1) {
              u.puestos[pIdx] = { ...u.puestos[pIdx], ...body };
              updatedPuesto = u.puestos[pIdx];
            }
          }
        });
        return updatedPuesto || {};
      }
    }
  }

  // 6. USUARIOS
  if (path === "/usuarios") {
    if (method === 'GET') return { items: DB.usuarios, total: DB.usuarios.length };
    if (method === 'POST') {
      const newItem = { id: DB.nextId(DB.usuarios), ...body };
      DB.usuarios.unshift(newItem);
      return newItem;
    }
  }
  const userMatch = path.match(/^\/usuarios\/(\d+)$/);
  if (userMatch) {
    const id = parseInt(userMatch[1]);
    if (method === 'DELETE') {
      DB.usuarios = DB.usuarios.filter(u => u.id !== id);
      return { success: true };
    }
    if (method === 'PATCH') {
      const idx = DB.usuarios.findIndex(u => u.id === id);
      if (idx !== -1) {
        DB.usuarios[idx] = { ...DB.usuarios[idx], ...body };
        return DB.usuarios[idx];
      }
    }
  }

  console.warn(`[DEMO DB] Unhandled path: ${method} ${path}`);
  return {};
}

// ---------------------

export async function apiFetch(path, options = {}) {
  const DEMO_MODE = true;
  if (DEMO_MODE) {
    return handleMockRequest(path, options);
  }

  // Original Backend Logic 
  const { headers, ...rest } = options;
  const h = new Headers(headers || {});
  h.set("Accept", "application/json");

  if (!h.has("Content-Type") && rest?.body && !(rest.body instanceof FormData)) {
    h.set("Content-Type", "application/json");
  }

  applyAuthHeaders(h, options);

  const res = await fetch(`${API_BASE}${path}`, { ...rest, headers: h });

  if (!res.ok) {
    let payload = null;
    try { payload = await res.json(); } catch { }
    const err = new Error(payload?.detail || `HTTP ${res.status}`);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  if (res.status === 204) return null;

  return res.json();
}

export async function apiFetchBlob(path, options = {}) {
  const DEMO_MODE = true;
  if (DEMO_MODE) {
    return new Blob(["Fake PDF Content"], { type: 'application/pdf' });
  }

  const { headers, ...rest } = options;
  const h = new Headers(headers || {});
  if (!h.has("Accept")) h.set("Accept", "*/*");
  applyAuthHeaders(h, options);
  const res = await fetch(`${API_BASE}${path}`, { ...rest, headers: h });
  if (!res.ok) {
    let payload = null;
    try { payload = await res.json(); } catch { }
    const err = new Error(payload?.detail || `HTTP ${res.status}`);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return res.blob();
}

export { API_BASE };
