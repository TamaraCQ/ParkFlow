import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { ToastProvider } from './components/ui'
import { ProveedorAuth } from './auth/contexto'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProveedorAuth>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ProveedorAuth>
    </BrowserRouter>
  </React.StrictMode>,
)
