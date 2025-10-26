import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View
} from "react-native";
// import Screen from "../components/Screen";
import {
  addSupplement,
  deleteSupplement,
  getSupplements,
  type Supplement,
} from "../lib/db";


export default function Manage() {
  const db = useSQLiteContext();
  const [name, setName] = useState("");
  const [supps, setSupps] = useState<Supplement[]>([]);

  async function load() {
    const all = await getSupplements(db);
    setSupps(all);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]); // re-fetch if db instance changes

  return (
    <View className="flex-1 p-4 gap-3 bg-bg">
      <View className="flex-row items-center gap-2">
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Add supplement (e.g., Vitamin D)"
          className="flex-1 border border-border rounded-xl px-3 py-2 bg-card text-fg"
        />
        <Pressable
          onPress={async () => {
            const trimmed = name.trim();
            if (!trimmed) return;
            try {
              await addSupplement(db, trimmed);
              setName("");
              load();
            } catch (e: any) {
              Alert.alert("Oops", e?.message ?? "Couldn't add");
            }
          }}
          className="px-4 py-2 rounded-xl bg-primary"
        >
          <Text className="text-primary-fg font-semibold">Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={supps}
        keyExtractor={(it) => String(it.id)}
        renderItem={({ item }) => (
          <View className="flex-row items-center justify-between px-3 py-2 border-b border-border">
            <Text className="text-base text-fg">{item.name}</Text>
            <Pressable
              onPress={async () => {
                await deleteSupplement(db, item.id);
                load();
              }}
              className="px-3 py-1 rounded-xl border border-border"
            >
              <Text className="text-red-500">Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}
