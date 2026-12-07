import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Tell the "Tap to update" bar (public/update-banner.js) which build this running code is.
(window as unknown as { __BUILD_ID__?: string }).__BUILD_ID__ = __BUILD_ID__;

// Precache the app shell so everything works offline; new versions apply on next load.
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
