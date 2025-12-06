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
  useState,
} from "react";
import { Platform, Pressable, useColorScheme as useRNColorScheme } from "react-native";
import { getThemeColors } from "./colors";

export type ThemePref = "light" | "dark";
type PrefSource = "system" | "user";
type Ctx = {
  pref: ThemePref; // user’s choice (or system when no override)
  setPref: (p: ThemePref) => void;
  cyclePref: () => void; // Light ↔ Dark manual toggle
  scheme: "light" | "dark"; // resolved scheme the UI is using
  hydrated: boolean; // preference loaded from storage
};

const THEME_KEY = "theme.pref.v1";
const ThemeCtx = createContext<Ctx | null>(null);

const normalizeScheme = (value: "light" | "dark" | null | undefined): ThemePref =>
  value === "dark" ? "dark" : "light";

async function getPrefFromStorage(): Promise<ThemePref | null> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return null;
    try {
      const stored = window.localStorage?.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") {
        return stored;
      }
    } catch {}
    return null;
  }

  try {
    const v = await SecureStore.getItemAsync(THEME_KEY);
    if (v === "light" || v === "dark") {
      return v;
    }
  } catch {}
  return null;
}

async function setPrefInStorage(value: ThemePref) {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return;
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
  const rnScheme = useRNColorScheme(); // device setting
  const { setColorScheme } = useNativeWindScheme(); // control NativeWind
  const [pref, setPrefState] = useState<ThemePref>("light");
  const [prefSource, setPrefSource] = useState<PrefSource>("system");
  const [hydrated, setHydrated] = useState(false);

  const applyPref = useCallback((value: ThemePref, source: PrefSource) => {
    setPrefSource(source);
    setPrefState(value);
  }, []);

  // Load saved preference or fallback to the current OS scheme
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await getPrefFromStorage();
      if (!active) return;
      if (saved) {
        applyPref(saved, "user");
      } else {
        applyPref(normalizeScheme(rnScheme), "system");
      }
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, [applyPref, rnScheme]);

  // Follow OS changes while the user hasn’t chosen a manual override
  useEffect(() => {
    if (!hydrated) return;
    if (prefSource !== "system") return;
    const next = normalizeScheme(rnScheme);
    if (next !== pref) {
      applyPref(next, "system");
    }
  }, [applyPref, hydrated, pref, prefSource, rnScheme]);

  // Persist only explicit user selections
  useEffect(() => {
    if (!hydrated) return;
    if (prefSource !== "user") return;
    setPrefInStorage(pref);
  }, [pref, hydrated, prefSource]);

  const scheme: "light" | "dark" = pref;

  // Apply `.dark` to <html> on web so CSS variables update there too
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // Tell NativeWind which scheme to render
  useEffect(() => {
    if (!hydrated) return;
    setColorScheme(scheme);
  }, [hydrated, scheme, setColorScheme]);

  // Keep OS root background in sync to avoid flashes
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(scheme === "dark" ? "black" : "white").catch(() => {});
  }, [scheme]);

  const setPref = useCallback(
    (value: ThemePref) => {
      applyPref(value, "user");
    },
    [applyPref]
  );

  const cyclePref = useCallback(() => {
    applyPref(pref === "dark" ? "light" : "dark", "user");
  }, [applyPref, pref]);

  const value = useMemo(
    () => ({ pref, setPref, cyclePref, scheme, hydrated }),
    [pref, setPref, cyclePref, scheme, hydrated]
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
  if (Platform.OS !== "web") return "";
  return scheme === "dark" ? "dark" : "";
}

export function HeaderThemeToggle() {
  const { pref, scheme, cyclePref } = useThemePref();
  const colors = useMemo(() => getThemeColors(scheme), [scheme]);

  return (
    <Pressable
      onPress={cyclePref}
      className="p-2 rounded-2xl"
      accessibilityLabel="Toggle theme"
      accessibilityHint="Cycles between light and dark themes"
      hitSlop={12}
    >
      <FontAwesome
        name={pref === "dark" ? "moon-o" : "sun-o"}
        size={20}
        color={pref === "dark" ? colors["theme-moon"] : colors["theme-sun"]}
      />
    </Pressable>
  );
}
