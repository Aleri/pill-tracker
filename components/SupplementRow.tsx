// components/SupplementRow.tsx
import { Pressable, Text, View } from "react-native";
// import Screen from "../components/Screen";
import { prettyTime } from "../lib/dates";
import { Supplement } from "../lib/db";

export function SupplementRow({
  item,
  taken,
  takenAt,           // NEW
  streak,
  onToggle,
}: {
  item: Supplement;
  taken: boolean;
  takenAt?: number | null; // NEW
  streak: number;
  onToggle: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
      <View className="flex-1 pr-3">
        <Text className="text-base font-semibold text-fg">{item.name}</Text>
        <Text className="text-xs text-fg/60">🔥 {streak}-day streak</Text>
        {taken && !!takenAt && (
          <Text className="text-xs text-fg/60 mt-0.5">
            Taken at {prettyTime(takenAt)}
          </Text>
        )}
      </View>
      <Pressable
        onPress={onToggle}
        className={`px-3 py-1 rounded-2xl border border-border ${taken ? "bg-primary" : "bg-card"}`}
      >
        <Text className={`text-sm ${taken ? "text-primary-fg" : "text-fg"}`}>
          {taken ? "Taken" : "Take"}
        </Text>
      </Pressable>
    </View>
  );
}
