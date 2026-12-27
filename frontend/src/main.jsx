import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './styles/optionA.css'
import { triggerStaleChunkReload } from './utils/lazyWithRetry'

// Recover cleanly when a browser tab holds stale chunk references after a new deployment
window.addEventListener('vite:preloadError', (event) => {
  if (triggerStaleChunkReload()) {
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
window.__NL_APP_MOUNTED = true;
