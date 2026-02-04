import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

import { App } from './App'
import { HashRouter } from 'react-router-dom'

import { mockFetch } from './mocks/mockApi';

// Habilitar Modo Demo (Mock API)
window.fetch = mockFetch;
console.log(" MODO DEMO ACTIVADO: window.fetch ha sido reemplazado por el mock.");

ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </HashRouter>,
)
