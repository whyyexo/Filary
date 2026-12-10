import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

type DemoContextValue = {
  demoEnabled: boolean;
  setDemoEnabled: (enabled: boolean) => void;
  toggleDemo: () => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: PropsWithChildren) {
  /** Activé par défaut — captures / démo visuelle site. */
  const [demoEnabled, setDemoEnabled] = useState(true);

  const toggleDemo = useCallback(() => {
    setDemoEnabled((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      demoEnabled,
      setDemoEnabled,
      toggleDemo,
    }),
    [demoEnabled, toggleDemo]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoProvider');
  return ctx;
}
