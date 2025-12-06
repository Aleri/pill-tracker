import { ReactNode } from "react";
import { View, ViewProps } from "react-native";
import { useThemeClass } from "../lib/theme";

type ScreenProps = ViewProps & {
  className?: string;
  children?: ReactNode;
};

export default function Screen({ className, children, ...rest }: ScreenProps) {
  const themeClass = useThemeClass();
  const mergedClassName = ["flex-1 bg-bg", themeClass, className]
    .filter(Boolean)
    .join(" ");

  return (
    <View {...rest} className={mergedClassName}>
      {children}
    </View>
  );
}
