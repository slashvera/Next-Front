export const THEMES = ["light", "dark", "system"];
export const DEFAULT_THEME = "system";
export const THEME_COOKIE = "nym_theme";

export function resolveTheme(value) {
  return THEMES.includes(value) ? value : DEFAULT_THEME;
}
