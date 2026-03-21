import { createContext, useContext, useState, useEffect } from 'react';

const RDKitContext = createContext(null);

export function useRDKit() {
  return useContext(RDKitContext);
}

export function RDKitProvider({ children }) {
  const [rdkit, setRdkit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRDKit() {
      try {
        // Load RDKit via script tag from public/ to avoid Vite ESM issues
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = '/RDKit_minimal.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });

        // initRDKitModule is now a global
        const instance = await window.initRDKitModule();
        if (!cancelled) {
          setRdkit(instance);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      }
    }

    loadRDKit();
    return () => { cancelled = true; };
  }, []);

  return (
    <RDKitContext.Provider value={{ rdkit, loading, error }}>
      {children}
    </RDKitContext.Provider>
  );
}
