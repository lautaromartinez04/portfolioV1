import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './App'
import { TransitionProvider } from './routes/components/TransitionContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <TransitionProvider>
      <App />
    </TransitionProvider>
  </HashRouter>
)
