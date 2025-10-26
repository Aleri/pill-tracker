import { FontAwesome } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import * as SystemUI from "expo-system-ui";
import { useColorScheme as useNativeWindScheme } from "nativewind";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { Platform, Pressable, useColorScheme as useRNColorScheme } from "react-native";

export type ThemePref = "light" | "dark";
type Ctx = {
  pref: ThemePref;                    // user’s choice
  setPref: (p: ThemePref) => void;
  cyclePref: () => void;              // Light → Dark → Light
  scheme: "light" | "dark";           // resolved scheme the UI is using
  hydrated: boolean;                  // preference loaded from storage
};

const THEME_KEY = "theme.pref.v1";
const ThemeCtx = createContext<Ctx | null>(null);

/** Platform+SSR safe key-value accessors */
async function getPrefFromStorage(): Promise<ThemePref | null> {
  // During SSR there is no window or native modules
  if (typeof window === "undefined") return null;

  if (Platform.OS === "web") {
    console.log('22222222 here', window.localStorage?.getItem(THEME_KEY));
    try {
      const v = window.localStorage?.getItem(THEME_KEY);
      if (v === "light" || v === "dark") return v;
    } catch {}
    return null;
  }

  try {
    const v = await SecureStore.getItemAsync(THEME_KEY);
    if (v === "light" || v === "dark") return v;
  } catch {}
  return null;
}

async function setPrefInStorage(value: ThemePref) {
  if (typeof window === "undefined") return;

  if (Platform.OS === "web") {
    try {
      window.localStorage?.setItem(THEME_KEY, value);
    } catch {}
    return;
  }

  try {
    await SecureStore.setItemAsync(THEME_KEY, value);
  } catch {}
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const rnScheme = useRNColorScheme();             // device setting
  const { setColorScheme } = useNativeWindScheme(); // control NativeWind
  const [pref, setPref] = useState<ThemePref>("light");
  const [hydrated, setHydrated] = useState(false);

  // Load saved preference (SSR-safe)
  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await getPrefFromStorage();
      if (mounted && saved) setPref(saved);
      setHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist when it changes (SSR-safe)
  useEffect(() => {
    if (!hydrated) return;
    setPrefInStorage(pref);
  }, [pref, hydrated]);

  // Resolve actual scheme shown
  const scheme: "light" | "dark" = useMemo(
    () => pref,
    [pref]
  );

  // Tell NativeWind which scheme to render
  useEffect(() => {
    setColorScheme(scheme);
  }, [scheme, setColorScheme]);

  // Keep OS root background in sync to avoid flashes
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(scheme === "dark" ? "black" : "white").catch(
      () => {}
    );
  }, [scheme]);

  const cyclePref = useCallback(
    () => setPref((p) => (p === "dark" ? "light" : "dark")),
    []
  );

  const value = useMemo(
    () => ({ pref, setPref, cyclePref, scheme, hydrated }),
    [pref, scheme, cyclePref, hydrated]
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useThemePref() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useThemePref must be used inside <ThemeProvider>");
  return ctx;
}

export function useThemeClass() {
  const { scheme } = useThemePref();
  return scheme === 'dark' ? 'dark' : '';
}

export function HeaderThemeToggle() {
  const { pref, cyclePref } = useThemePref();

  return (
    <Pressable 
      onPress={cyclePref} 
      className="p-2 rounded-2xl"
      accessibilityLabel="Toggle theme"
    >
      <FontAwesome 
        name={pref === "dark" ? "moon-o" : "sun-o"} 
        size={20} 
        color={pref === "dark" ? "#3b82f6" : "#f8d54cdb"} // Lighter blue for moon, lighter yellow for sun
      />
    </Pressable>
  );
}
