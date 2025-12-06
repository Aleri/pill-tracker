// app/_layout.tsx
import { Link, Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { Suspense } from "react";
import { Pressable, Text, View } from "react-native";
import "../global.css";
import { getThemeColors } from "../lib/colors";
import { migrate } from "../lib/db";
import { HeaderThemeToggle, ThemeProvider, useThemePref } from "../lib/theme";

function ThemedStack() {
  const { scheme } = useThemePref();
  const colors = getThemeColors(scheme);
  const themeClass = scheme === "dark" ? "dark" : "";

  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontWeight: "700" },
        headerStyle: { backgroundColor: colors['header-bg'] },
        headerTintColor: colors['header-fg'],
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Pill Tracker",
          headerLeft: () => null,
          headerRight: () => (
            <View className={`flex-row items-center gap-3 mr-4 ${themeClass}`}>
              <Link href="/history" asChild>
                <Pressable
                  className="px-3 py-1"
                  accessibilityRole="button"
                  accessibilityLabel="Go to history"
                >
                  <Text className="font-semibold text-header-fg">History</Text>
                </Pressable>
              </Link>
              <Link href="/manage" asChild>
                <Pressable
                  className="px-3 py-1"
                  accessibilityRole="button"
                  accessibilityLabel="Go to manage supplements"
                >
                  <Text className="font-semibold text-header-fg">Manage</Text>
                </Pressable>
              </Link>
              <HeaderThemeToggle />
            </View>
          ),
        }}
      />
      <Stack.Screen name="history" options={{ title: "History" }} />
      <Stack.Screen name="manage" options={{ title: "Manage" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Suspense fallback={<Text style={{ padding: 16 }}>Loading database…</Text>}>
        <SQLiteProvider databaseName="pilltr.db" onInit={migrate} useSuspense>
          <ThemedStack />
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
  );
}
