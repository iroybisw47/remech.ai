import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RDKitProvider } from './components/RDKitProvider';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RDKitProvider>
      <App />
    </RDKitProvider>
  </StrictMode>,
);
