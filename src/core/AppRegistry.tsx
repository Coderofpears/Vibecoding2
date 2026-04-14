"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface App {
  id: string;
  name: string;
  icon: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  pinned: boolean;
}

interface AppRegistryType {
  apps: App[];
  registeredApps: App[];
  addApp: (app: App) => void;
  removeApp: (id: string) => void;
  getApp: (id: string) => App | undefined;
  updateApp: (id: string, updates: Partial<App>) => void;
}

const defaultApps: App[] = [
  { id: "terminal", name: "Terminal", icon: "⌨️", defaultWidth: 800, defaultHeight: 500, minWidth: 400, minHeight: 300, pinned: true },
  { id: "files", name: "File Explorer", icon: "📁", defaultWidth: 800, defaultHeight: 600, minWidth: 500, minHeight: 400, pinned: true },
  { id: "editor", name: "Text Editor", icon: "📝", defaultWidth: 700, defaultHeight: 500, minWidth: 400, minHeight: 300, pinned: true },
  { id: "settings", name: "Settings", icon: "⚙️", defaultWidth: 600, defaultHeight: 500, minWidth: 500, minHeight: 400, pinned: false },
  { id: "taskmanager", name: "Task Manager", icon: "📊", defaultWidth: 700, defaultHeight: 500, minWidth: 600, minHeight: 400, pinned: false },
  { id: "calculator", name: "Calculator", icon: "🔢", defaultWidth: 320, defaultHeight: 450, minWidth: 320, minHeight: 450, pinned: false },
  { id: "vibecoder", name: "Vibe Coder", icon: "✨", defaultWidth: 700, defaultHeight: 500, minWidth: 500, minHeight: 400, pinned: false },
  { id: "assistant", name: "AI Assistant", icon: "🤖", defaultWidth: 500, defaultHeight: 600, minWidth: 400, minHeight: 500, pinned: false },
  { id: "recycle", name: "Recycle Bin", icon: "🗑️", defaultWidth: 500, defaultHeight: 400, minWidth: 400, minHeight: 300, pinned: false },
];

const AppRegistryContext = createContext<AppRegistryType | null>(null);

export function AppRegistryProvider({ children }: { children: ReactNode }) {
  const [apps, setApps] = useState<App[]>(defaultApps);
  const [registeredApps, setRegisteredApps] = useState<App[]>([]);

  const addApp = useCallback((app: App) => {
    setApps((prev) => [...prev, app]);
    setRegisteredApps((prev) => [...prev, app]);
  }, []);

  const removeApp = useCallback((id: string) => {
    setApps((prev) => prev.filter((a) => a.id !== id));
    setRegisteredApps((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const getApp = useCallback((id: string) => {
    return apps.find((a) => a.id === id) || registeredApps.find((a) => a.id === id);
  }, [apps, registeredApps]);

  const updateApp = useCallback((id: string, updates: Partial<App>) => {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  }, []);

  return (
    <AppRegistryContext.Provider value={{ apps, registeredApps, addApp, removeApp, getApp, updateApp }}>
      {children}
    </AppRegistryContext.Provider>
  );
}

export function useAppRegistry() {
  const context = useContext(AppRegistryContext);
  if (!context) throw new Error("useAppRegistry must be used within AppRegistryProvider");
  return context;
}