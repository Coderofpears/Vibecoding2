"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type ThemeMode = "light" | "dark";
type AccentColor = "blue" | "purple" | "red" | "green" | "orange" | "teal";

interface ThemeContextType {
  theme: ThemeMode;
  accent: AccentColor;
  wallpaper: string;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentColor) => void;
  setWallpaper: (wallpaper: string) => void;
}

const WALLPAPERS = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  "linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
  "linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)",
  "linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)",
  "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)",
];

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [accent, setAccentState] = useState<AccentColor>("blue");
  const [wallpaper, setWallpaperState] = useState<string>(WALLPAPERS[0]);

  useEffect(() => {
    const storedTheme = localStorage.getItem("vibecode-theme") as ThemeMode;
    const storedAccent = localStorage.getItem("vibecode-accent") as AccentColor;
    const storedWallpaper = localStorage.getItem("vibecode-wallpaper");

    if (storedTheme) setThemeState(storedTheme);
    if (storedAccent) setAccentState(storedAccent);
    if (storedWallpaper) setWallpaperState(storedWallpaper);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-accent", accent);
    localStorage.setItem("vibecode-theme", theme);
    localStorage.setItem("vibecode-accent", accent);
  }, [theme, accent]);

  useEffect(() => {
    localStorage.setItem("vibecode-wallpaper", wallpaper);
  }, [wallpaper]);

  const setTheme = (newTheme: ThemeMode) => setThemeState(newTheme);
  const setAccent = (newAccent: AccentColor) => setAccentState(newAccent);
  const setWallpaper = (newWallpaper: string) => setWallpaperState(newWallpaper);

  return (
    <ThemeContext.Provider
      value={{ theme, accent, wallpaper, setTheme, setAccent, setWallpaper }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export { WALLPAPERS };
export type { ThemeMode, AccentColor };