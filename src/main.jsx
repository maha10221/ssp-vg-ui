import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadConfig } from './config.js'

loadConfig().then(() => {
  createRoot(document.getElementById('root')).render(
    // <StrictMode>
      <App />
    /* </StrictMode>, */
  )
}).catch(err => {
  console.error("Critical: Failed to load configuration", err);
});
