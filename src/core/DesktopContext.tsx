"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

export interface DesktopIcon {
  id: string;
  appId: string;
  name: string;
  icon: string;
  x: number;
  y: number;
}

interface DesktopContextType {
  icons: DesktopIcon[];
  selectedIcon: string | null;
  addIcon: (appId: string, name: string, icon: string, x: number, y: number) => void;
  removeIcon: (id: string) => void;
  moveIcon: (id: string, x: number, y: number) => void;
  selectIcon: (id: string | null) => void;
}

const defaultIcons: DesktopIcon[] = [
  { id: "desktop-1", appId: "terminal", name: "Terminal", icon: "⌨️", x: 20, y: 20 },
  { id: "desktop-2", appId: "files", name: "File Explorer", icon: "📁", x: 20, y: 100 },
  { id: "desktop-3", appId: "editor", name: "Text Editor", icon: "📝", x: 20, y: 180 },
  { id: "desktop-4", appId: "settings", name: "Settings", icon: "⚙️", x: 20, y: 260 },
  { id: "desktop-5", appId: "calculator", name: "Calculator", icon: "🔢", x: 100, y: 20 },
  { id: "desktop-6", appId: "taskmanager", name: "Task Manager", icon: "📊", x: 100, y: 100 },
];

const DesktopContext = createContext<DesktopContextType | null>(null);

export function DesktopProvider({ children }: { children: ReactNode }) {
  const [icons, setIcons] = useState<DesktopIcon[]>(defaultIcons);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("vibecode-linux-desktop");
    if (stored) {
      try {
        setIcons(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("vibecode-linux-desktop", JSON.stringify(icons));
  }, [icons]);

  const addIcon = useCallback((appId: string, name: string, icon: string, x: number, y: number) => {
    const id = `desktop-${Date.now()}`;
    setIcons((prev) => [...prev, { id, appId, name, icon, x, y }]);
  }, []);

  const removeIcon = useCallback((id: string) => {
    setIcons((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const moveIcon = useCallback((id: string, x: number, y: number) => {
    setIcons((prev) => prev.map((i) => (i.id === id ? { ...i, x, y } : i)));
  }, []);

  const selectIcon = useCallback((id: string | null) => {
    setSelectedIcon(id);
  }, []);

  return (
    <DesktopContext.Provider
      value={{ icons, selectedIcon, addIcon, removeIcon, moveIcon, selectIcon }}
    >
      {children}
    </DesktopContext.Provider>
  );
}

export function useDesktop() {
  const context = useContext(DesktopContext);
  if (!context) throw new Error("useDesktop must be used within DesktopProvider");
  return context;
}