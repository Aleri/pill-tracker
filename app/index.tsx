// app/index.tsx
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
// NEW imports
// NEW imports
import { useFocusEffect } from "expo-router"; // you can also import from '@react-navigation/native'
import { useCallback } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
// import Screen from "../components/Screen";
import { SupplementRow } from "../components/SupplementRow";
import { useThemeClass } from "../lib/theme";

import {
  type Supplement,
  currentStreak,
  getSupplements,
  getTodayStatuses,
  getTodayTakenAts, // NEW
  toggleTodayTaken,
} from "../lib/db";

export default function Home() {
  const db = useSQLiteContext();
  const themeClass = useThemeClass();
  const [supps, setSupps] = useState<Supplement[]>([]);
  const [todayMap, setTodayMap] = useState<Record<number, boolean>>({});
  const [todayTimes, setTodayTimes] = useState<Record<number, number | null>>({}); // NEW
  const [streaks, setStreaks] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [s, map, times] = await Promise.all([
      getSupplements(db),
      getTodayStatuses(db),
      getTodayTakenAts(db), // NEW
    ]);
    setSupps(s);
    setTodayMap(map);
    setTodayTimes(times);   // NEW

    const entries = await Promise.all(
      s.map(async (it) => [it.id, await currentStreak(db, it.id)] as const)
    );
    setStreaks(Object.fromEntries(entries));
    setLoading(false);
  };

  useFocusEffect(
  useCallback(() => {
    load();
    // no cleanup needed; returning nothing is fine here
  }, [db]) // refetch if the db instance changes
);

  const handleToggle = async (id: number) => {
    const newState = await toggleTodayTaken(db, id);
    setTodayMap((m) => ({ ...m, [id]: newState }));
    // keep the time accurate
    setTodayTimes((t) => ({ ...t, [id]: newState ? Date.now() : null }));
    // recompute just this item's streak
    const newStreak = await currentStreak(db, id);
    setStreaks((s) => ({ ...s, [id]: newStreak }));
  };

  return (
    <View className={`flex-1 bg-bg ${themeClass}`}>
      {supps.length === 0 ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-center text-base text-fg">
            No supplements yet. Go to <Text className="font-semibold text-primary">Manage</Text> to add your first one.
          </Text>
        </View>
      ) : (
        <FlatList
          data={supps}
          keyExtractor={(it) => String(it.id)}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          renderItem={({ item }) => (
            <SupplementRow
              item={item}
              taken={!!todayMap[item.id]}
              takenAt={todayTimes[item.id] ?? null}   // NEW
              streak={streaks[item.id] ?? 0}
              onToggle={() => handleToggle(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}
