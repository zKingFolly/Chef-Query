import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';
// Self-hosted fonts (no requests to Google). Boldonse has a single weight; Prompt loads only
// the weights the UI uses.
import '@fontsource/boldonse';
import '@fontsource/prompt/400.css';
import '@fontsource/prompt/400-italic.css';
import '@fontsource/prompt/500.css';
import '@fontsource/prompt/600.css';
import '@fontsource/prompt/700.css';
import './index.css';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

// Remove legacy local mock accounts and data (including their plaintext passwords).
try {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('cq-mock-')) localStorage.removeItem(key);
  }
} catch {
  // Storage may be disabled; API sessions do not depend on browser storage.
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* reducedMotion="user": movement is switched off for people who ask their OS for less motion */}
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
      {/* Vercel Web Analytics: page views, no cookies; only reports on the deployed site */}
      <Analytics />
    </MotionConfig>
  </StrictMode>,
);
