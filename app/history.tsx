import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
// import View from "../components/View";
import { pretty } from "../lib/dates";
import { last30Days } from "../lib/db";


export default function History() {
  const db = useSQLiteContext();
  const [rows, setRows] = useState<Array<{ date: string; names: string }>>([]);

  useEffect(() => {
    (async () => {
      const data = await last30Days(db);
      setRows(data);
    })();
  }, [db]);

  return (
    <View className="flex-1 bg-bg">
      <FlatList
        data={rows}
        keyExtractor={(it) => it.date}
        ListEmptyComponent={
          <View className="p-6">
            <Text className="text-base text-fg">No history yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-4 py-3 border-b border-border">
            <Text className="font-semibold text-fg">{pretty(item.date)}</Text>
            <Text className="text-sm text-fg/60">{item.names}</Text>
          </View>
        )}
      />
    </View>
  );
}
