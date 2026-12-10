import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

export type DropdownAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type DropdownPlacement = {
  top: number;
  left: number;
  width: number;
};

type PortalEntry = {
  id: string;
  placement: DropdownPlacement;
  node: ReactNode;
  onDismiss: () => void;
};

export const HOME_DROPDOWN_WIDTH = 212;

type HomeDropdownPortalContextValue = {
  present: (entry: PortalEntry) => void;
  dismiss: (id?: string) => void;
};

const HomeDropdownPortalContext = createContext<HomeDropdownPortalContextValue>({
  present: () => {},
  dismiss: () => {},
});

export function HomeDropdownPortalProvider({ children }: { children: React.ReactNode }) {
  const [entry, setEntry] = useState<PortalEntry | null>(null);

  const present = useCallback((next: PortalEntry) => setEntry(next), []);
  const dismiss = useCallback((id?: string) => {
    setEntry((current) => {
      if (!current) return null;
      if (id && current.id !== id) return current;
      return null;
    });
  }, []);

  const value = useMemo(() => ({ present, dismiss }), [present, dismiss]);

  return (
    <HomeDropdownPortalContext.Provider value={value}>
      <View style={styles.host}>
        {children}
        {entry ? (
          <MenuLayer>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              style={styles.backdrop}
              onPress={() => {
                entry.onDismiss();
                dismiss(entry.id);
              }}
            />
            <View
              pointerEvents="auto"
              style={[
                styles.menuSlot,
                {
                  top: entry.placement.top,
                  left: entry.placement.left,
                  width: entry.placement.width,
                },
              ]}
            >
              {entry.node}
            </View>
          </MenuLayer>
        ) : null}
      </View>
    </HomeDropdownPortalContext.Provider>
  );
}

function MenuLayer({ children }: { children: ReactNode }) {
  const { width, height } = Dimensions.get('window');
  const frame = (
    <View style={{ width, height }} pointerEvents="box-none">
      {children}
    </View>
  );
  if (Platform.OS === 'ios') {
    return <FullWindowOverlay>{frame}</FullWindowOverlay>;
  }
  return (
    <View style={styles.layer} pointerEvents="box-none">
      {children}
    </View>
  );
}

export function useHomeDropdownPortal() {
  return useContext(HomeDropdownPortalContext);
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  layer: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    zIndex: 200,
    elevation: 200,
  },
  backdrop: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
  },
  menuSlot: {
    position: 'absolute',
  },
});
