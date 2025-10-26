// components/Screen.tsx
import { ViewProps } from "react-native";
export default function Screen({ style, ...p }: ViewProps) {
  return <Screen className="flex-1" {...p} />;
}
