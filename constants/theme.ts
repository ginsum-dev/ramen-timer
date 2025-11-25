/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";
const neutral50 = "#fafafa";
const neutral100 = "#f5f5f5";
const neutral200 = "#e5e5e5";
const neutral300 = "#d4d4d4";
const neutral400 = "#a1a1a1";
const neutral500 = "#737373";
const neutral600 = "#525252";
const neutral700 = "#404040";
const neutral800 = "#262626";
const neutral900 = "#171717";

export const Colors = {
  light: {
    text: neutral800,
    background: neutral50,
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: neutral200,
    background: neutral900,
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const COLORS = {
  primary: "#615fff",
  secondary: "#a3b3ff",
  accent: "#ffe66d",
  background: neutral50,
  text: neutral800,
  textLight: "#666666",
  border: "#e0e0e0",
  success: "#51cf66",
  warning: "#ffd43b",
  danger: "#ff6b6b",
};

export const COLORS_GRAY = {
  50: neutral50,
  100: neutral100,
  200: neutral200,
  300: neutral300,
  400: neutral400,
  500: neutral500,
  600: neutral600,
  700: neutral700,
  800: neutral800,
  900: neutral900,
};

export const SIZES = {
  small: 12,
  medium: 16,
  large: 20,
  xlarge: 24,
  xxlarge: 32,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 64,
};
