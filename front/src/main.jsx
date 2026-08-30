import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App.jsx'
import './style.css'
import './design-system/motion.css'
import { ThemeProvider } from './theme/ThemeProvider'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
)
