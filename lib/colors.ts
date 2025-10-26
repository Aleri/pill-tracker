// lib/colors.ts
// Utility to convert CSS custom properties to React Native compatible colors

export function getThemeColors(scheme: 'light' | 'dark') {
  // These match exactly what's defined in global.css
  const colorMaps = {
    light: {
      bg: 'rgb(255, 255, 255)',           // --bg: 255 255 255
      fg: 'rgb(17, 24, 39)',              // --fg: 17 24 39
      card: 'rgb(255, 255, 255)',         // --card: 255 255 255
      border: 'rgb(228, 228, 231)',       // --border: 228 228 231
      primary: 'rgb(0, 0, 0)',            // --primary: 0 0 0
      'primary-fg': 'rgb(255, 255, 255)', // --primary-fg: 255 255 255
      'header-bg': 'rgb(255, 255, 255)', // --header-bg: 255 255 255
      'header-fg': 'rgb(17, 24, 39)',     // --header-fg: 17 24 39
      'theme-sun': 'rgb(248, 213, 76)',   // --theme-sun: 248 213 76
      'theme-moon': 'rgb(59, 130, 246)',  // --theme-moon: 59 130 246
    },
    dark: {
      bg: 'rgb(30, 42, 40)',              // --bg: 30 42 40 (Deep teal gray)
      fg: 'rgb(226, 232, 240)',           // --fg: 226 232 240 (Soft white)
      card: 'rgb(37, 51, 48)',            // --card: 37 51 48 (Slightly lighter teal gray)
      border: 'rgb(148, 163, 184)',       // --border: 148 163 184 (Muted gray)
      primary: 'rgb(45, 212, 191)',       // --primary: 45 212 191 (Mint green)
      'primary-fg': 'rgb(30, 42, 40)',   // --primary-fg: 30 42 40 (Deep teal gray)
      'header-bg': 'rgb(30, 42, 40)',    // --header-bg: 30 42 40 (Deep teal gray)
      'header-fg': 'rgb(226, 232, 240)',  // --header-fg: 226 232 240 (Soft white)
      'theme-sun': 'rgb(248, 213, 76)',   // --theme-sun: 248 213 76 (same in both themes)
      'theme-moon': 'rgb(59, 130, 246)',  // --theme-moon: 59 130 246 (same in both themes)
    }
  };

  return colorMaps[scheme];
}
