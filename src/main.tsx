import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { initMonitoring } from './lib/monitoring';
import { SyncProvider } from './sync/SyncProvider';
// Self-hosted fonts (cached offline by the service worker). CJK fonts are split by unicode-range,
// so the browser downloads only the slices for characters actually on screen.
// Both skins: Inter + Outfit, with LXGW WenKai for Chinese characters and Noto Sans KR for Hangul.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/noto-sans-kr/400.css';
import '@fontsource/noto-sans-kr/500.css';
import '@fontsource/noto-sans-kr/700.css';
import 'lxgw-wenkai-webfont/lxgwwenkai-regular.css';
import './styles/global.css';

initMonitoring();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SyncProvider>
        <App />
      </SyncProvider>
    </BrowserRouter>
  </StrictMode>,
);

// Offline support and "install app" (production only, so dev reloads stay fresh).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
