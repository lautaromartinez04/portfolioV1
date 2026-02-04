// src/hooks/useFetch.js
import { useState } from 'react'

export const useFetch = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Tu API-Key debe vivir en una env var, p.ej. REACT_APP_API_KEY
  const API_KEY = process.env.REACT_APP_API_KEY

  const fetchData = async (url, options = {}) => {
    setLoading(true)
    setError(null)
    console.log('[Mock Fetch] Requesting:', url);

    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay

    try {
      let mockResponse = [];

      // Basic routing for mocks
      if (url.includes('/productos')) {
        mockResponse = [
          { id: 1, nombre: "Arroz Gallo Oro", precio: 1250.50, codigo: "7790040001" },
          { id: 2, nombre: "Fideos Matarazzo", precio: 980.00, codigo: "7790040002" },
          { id: 3, nombre: "Coca Cola 2.25L", precio: 2300.00, codigo: "7790040003" },
          { id: 4, nombre: "Aceite Natura 1.5L", precio: 1800.00, codigo: "7790040004" }
        ];
      } else if (url.includes('/ofertas')) {
      } else if (url.includes('ping') || url.includes('/ping')) {
        mockResponse = { status: 'ok' };
      } else if (url.includes('/articulo')) {
        // Mock single article
        mockResponse = {
          codigo: "ART-001",
          marca: "Marca Genérica",
          descripcion: "descripcion1",
          precio: 1000.00,
          codigo_barra: "123456789",
          tipoaccion: "DEFAULT"
        };
      } else if (url.includes('/cambios-precios')) {
        mockResponse = {
          cambios: [
            { codigo: "P001", proveedor: "Proveedor A", marca: "Marca A", descripcion: "Articulo de prueba 1", precio: 1500.00, cbarra: "11111", preciosinimp: 1200 },
            { codigo: "P002", proveedor: "Proveedor B", marca: "Marca B", descripcion: "Articulo de prueba 2", precio: 2500.00, cbarra: "22222", preciosinimp: 2000 },
            { codigo: "P003", proveedor: "Proveedor C", marca: "Marca C", descripcion: "Articulo de prueba 3", precio: 500.00, cbarra: "33333", preciosinimp: 400 }
          ]
        };
      } else if (url.includes('/promociones') || url.includes('/ofertas')) {
        // Used in OfertasActivas generally
        mockResponse = {
          cambios: [ // OfertasActivas expects { cambios: [...] } or direct array depending on implementation? Checking code: data.cambios
            {
              codigo: "O001", marca: "Marca Fake", descripcion: "Articulo Falso 1",
              precio_actual: 1200, precio_con_promo: 1000, percentage_descuento: 20,
              fecha_desde: "2023-01-01", fecha_hasta: "2030-12-31",
              tipo: 'VIGENTE',
              cantidad_promo: 1, porcentaje_descuento: 20
            },
            {
              codigo: "O002", marca: "Marca Fake", descripcion: "Articulo Falso 2",
              precio_actual: 3000, precio_con_promo: 2500, percentage_descuento: 15,
              fecha_desde: "2023-01-01", fecha_hasta: "2030-12-31",
              tipo: 'NUEVA',
              cantidad_promo: 1, porcentaje_descuento: 15
            }
          ]
        };
      } else if (url.includes('/listas')) {
        mockResponse = [
          { id: 1, nombre: "Lista General", fecha: "2023-10-27" },
          { id: 2, nombre: "Lista Mayorista", fecha: "2023-10-26" }
        ];
      } else {
        console.warn('[Mock Fetch] No mock data for:', url);
        // Default empty array or object to avoid crashes
        mockResponse = [];
      }

      setData(mockResponse)
    } catch (err) {
      setError(err.message || 'Error simulado')
    } finally {
      setLoading(false)
    }
  }

  return { data, loading, error, fetchData }
}
