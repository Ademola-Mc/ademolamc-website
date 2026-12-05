import React from 'react';
import ReactDOM from 'react-dom/client';
import TransitionRouter from '@/components/TransitionRouter';
import App from '@/App';
import '@/index.css';
import '@/glass.css';
import { startGlass } from '@/lib/glass';
import { AuthModalProvider } from '@/contexts/AuthModalContext';

// index.html carries the home page's link-preview tags for crawlers that skip JavaScript. Drop them
// here, so each page's own tags from PageMeta are the only ones (no second description on other pages).
document.querySelectorAll('head [data-static]').forEach(tag => tag.remove());
startGlass();
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TransitionRouter>
      <AuthModalProvider>
        <App />
      </AuthModalProvider>
    </TransitionRouter>
  </React.StrictMode>
);