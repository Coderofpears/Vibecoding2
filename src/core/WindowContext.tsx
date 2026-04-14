"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { useEffect, useRef } from "react";

export interface WindowState {
  id: string;
  appId: string;
  title: string;
  icon?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  isMinimized: boolean;
  isMaximized: boolean;
  isFocused: boolean;
  zIndex: number;
}

interface WindowContextType {
  windows: WindowState[];
  focusedId: string | null;
  addWindow: (appId: string, title: string, icon?: string, width?: number, height?: number, minWidth?: number, minHeight?: number) => string;
  removeWindow: (id: string) => void;
  updateWindow: (id: string, updates: Partial<WindowState>) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  getWindow: (id: string) => WindowState | undefined;
}

const WindowContext = createContext<WindowContextType | null>(null);

let zIndexCounter = 100;

export function WindowProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const addWindow = useCallback(
    (
      appId: string,
      title: string,
      icon?: string,
      width = 800,
      height = 600,
      minWidth = 400,
      minHeight = 300
    ): string => {
      const id = `window-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newWindow: WindowState = {
        id,
        appId,
        title,
        icon,
        x: 100 + windows.length * 30,
        y: 100 + windows.length * 30,
        width,
        height,
        minWidth,
        minHeight,
        isMinimized: false,
        isMaximized: false,
        isFocused: true,
        zIndex: ++zIndexCounter,
      };
      setWindows((prev) => [...prev.map((w) => ({ ...w, isFocused: false })), newWindow]);
      setFocusedId(id);
      return id;
    },
    [windows.length]
  );

  const removeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setFocusedId((current) => (current === id ? null : current));
  }, []);

  const updateWindow = useCallback((id: string, updates: Partial<WindowState>) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  }, []);

  const focusWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => ({
        ...w,
        isFocused: w.id === id,
        zIndex: w.id === id ? ++zIndexCounter : w.zIndex,
      }))
    );
    setFocusedId(id);
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMaximized: true, x: 0, y: 0, width: window.innerWidth, height: window.innerHeight - 48 } : w
      )
    );
  }, []);

  const restoreWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMaximized: false, width: w.minWidth, height: w.minHeight } : w
      )
    );
  }, []);

  const getWindow = useCallback((id: string) => {
    return windows.find((w) => w.id === id);
  }, [windows]);

  return (
    <WindowContext.Provider
      value={{
        windows,
        focusedId,
        addWindow,
        removeWindow,
        updateWindow,
        focusWindow,
        minimizeWindow,
        maximizeWindow,
        restoreWindow,
        getWindow,
      }}
    >
      {children}
    </WindowContext.Provider>
  );
}

export function useWindows() {
  const context = useContext(WindowContext);
  if (!context) throw new Error("useWindows must be used within WindowProvider");
  return context;
}