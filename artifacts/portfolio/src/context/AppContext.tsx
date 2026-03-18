import { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Mode = 'core' | 'about' | 'skills' | 'projects' | 'experience' | 'contact';

interface AppContextValue {
  mode: Mode;
  prevMode: Mode | null;
  setMode: (next: Mode) => void;
}

const AppContext = createContext<AppContextValue>({
  mode: 'core',
  prevMode: null,
  setMode: () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>('core');
  const [prevMode, setPrevMode] = useState<Mode | null>(null);

  const setMode = useCallback((next: Mode) => {
    setPrevMode(mode);
    setModeState(next);
  }, [mode]);

  useEffect(() => {
    if (mode === 'core') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mode]);

  return (
    <AppContext.Provider value={{ mode, prevMode, setMode }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
