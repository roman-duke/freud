import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.tsx'
import { WebSocketProvider } from './app/context/socket-context.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WebSocketProvider webSocketUrl={import.meta.env.VITE_FREUD_SOCKET_URL}>
      <App />
    </WebSocketProvider>
  </StrictMode>,
)
