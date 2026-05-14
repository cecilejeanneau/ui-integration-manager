import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './assets/style/index.css';
import App from './App.tsx';

import "./assets/style/material-symbols-rounded.css"; // Material Symbols Rounded font
import "normalize.css"; // Normalize CSS for consistent styling across browsers
import "@fontsource/montserrat/400.css";
import "@fontsource/roboto/400.css";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
