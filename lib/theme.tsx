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
import { Platform, Pressable, Text, useColorScheme as useRNColorScheme } from "react-native";

export type ThemePref = "system" | "light" | "dark";
type Ctx = {
  pref: ThemePref;                    // user’s choice
  setPref: (p: ThemePref) => void;
  cyclePref: () => void;              // System → Dark → Light → System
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
      if (v === "light" || v === "dark" || v === "system") return v;
    } catch {}
    return null;
  }

  try {
    const v = await SecureStore.getItemAsync(THEME_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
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
  const [pref, setPref] = useState<ThemePref>("system");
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
    () => (pref === "system" ? (rnScheme === "dark" ? "dark" : "light") : pref),
    [pref, rnScheme]
  );

  // Tell NativeWind which scheme to render
  useEffect(() => {
    setColorScheme(pref === "system" ? "system" : scheme);
  }, [pref, scheme, setColorScheme]);

  // Keep OS root background in sync to avoid flashes
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(scheme === "dark" ? "black" : "white").catch(
      () => {}
    );
  }, [scheme]);

  const cyclePref = useCallback(
    () => setPref((p) => (p === "system" ? "dark" : p === "dark" ? "light" : "system")),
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

export function HeaderThemeToggle() {
  const { pref, cyclePref } = useThemePref();
  const label = pref === "system" ? "System" : pref === "dark" ? "Dark" : "Light";
  return (
    <Pressable onPress={cyclePref} className="px-3 py-1 rounded-2xl border">
      <Text className="font-semibold">{label}</Text>
    </Pressable>
  );
}
