export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "adeeb_portfolio_theme";
export const DEFAULT_THEME: ThemeMode = "light";

export const THEME_PALETTE = {
  light: {
    background: "#F5F1E8",
    secondaryBackground: "#ECE6DA",
    surface: "#FCFAF5",
    surfaceElevated: "#FFFFFF",
    primaryNavy: "#24364B",
    deepNavy: "#172638",
    champagne: "#C6AD7B",
    mutedGold: "#B99B67",
    primaryText: "#252C35",
    secondaryText: "#69717B",
    mutedText: "#8A8A83",
    border: "#DDD5C7",
  },
  dark: {
    background: "#141B24",
    secondaryBackground: "#1B2531",
    surface: "#222E3B",
    surfaceElevated: "#293747",
    primaryNavy: "#344A62",
    deepNavy: "#101722",
    champagne: "#D7C29A",
    mutedGold: "#B99B67",
    primaryText: "#F3EFE6",
    secondaryText: "#C1C6CC",
    mutedText: "#929CA8",
    border: "#394655",
  },
} as const;
