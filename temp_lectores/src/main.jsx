import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { customFetch } from './utils/mockFetch'
import { MockWebSocket } from './utils/mockWebSocket'

// Force Mock Fetch & WebSocket Globally for this Demo App
window.fetch = customFetch;
window.WebSocket = MockWebSocket;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
