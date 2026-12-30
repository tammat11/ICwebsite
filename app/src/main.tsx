import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';

const rootEl = document.getElementById('root')!;
const appTree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const normalizePath = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p || '/');
const prerenderedPath = rootEl.getAttribute('data-prerendered-path');
const currentPath = normalizePath(window.location.pathname);

if (prerenderedPath && normalizePath(prerenderedPath) === currentPath && rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, appTree);
} else {
  rootEl.innerHTML = '';
  createRoot(rootEl).render(appTree);
}
