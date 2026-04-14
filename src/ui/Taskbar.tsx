"use client";

import { useState } from "react";
import { useTheme } from "../core/ThemeContext";
import { useWindows, WindowState } from "../core/WindowContext";
import { useAppRegistry } from "../core/AppRegistry";

interface TaskbarProps {
  onToggleStartMenu: () => void;
  onToggleTray: () => void;
  onOpenApp: (appId: string) => void;
}

export function Taskbar({ onToggleStartMenu, onToggleTray, onOpenApp }: TaskbarProps) {
  const { theme, setTheme } = useTheme();
  const { windows, focusWindow, minimizeWindow } = useWindows();
  const { apps } = useAppRegistry();

  const handleIconClick = (appId: string) => {
    const window = windows.find((w) => w.appId === appId);
    if (window) {
      if (window.isMinimized) {
        focusWindow(window.id);
      } else {
        minimizeWindow(window.id);
      }
    } else {
      onOpenApp(appId);
    }
  };

  const pinnedApps = apps.filter((a) => a.pinned);

  return (
    <div
      className="h-[var(--taskbar-height)] fixed bottom-0 left-0 right-0 flex items-center justify-between px-2"
      style={{
        background: theme === "dark" ? "rgba(45, 45, 45, 0.85)" : "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(20px)",
        borderTop: theme === "dark" ? "1px solid #404040" : "1px solid #e0e0e0",
      }}
    >
      <div className="flex items-center gap-1">
        <button
          className="w-10 h-10 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
          title="Activities"
        >
          <span className="text-xl">⊞</span>
        </button>
        <button
          className="w-10 h-10 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
          onClick={onToggleStartMenu}
          title="Apps"
        >
          <span className="text-xl">⠿</span>
        </button>
      </div>

      <div className="flex items-center gap-1">
        {pinnedApps.map((app) => {
          const window = windows.find((w) => w.appId === app.id);
          const isActive = window && !window.isMinimized;
          const isOpen = !!window;
          return (
            <button
              key={app.id}
              className={`relative h-10 px-3 flex items-center justify-center rounded hover:bg-[var(--surface-hover)] transition-colors ${
                isActive ? "bg-[var(--accent-light)]" : ""
              }`}
              onClick={() => handleIconClick(app.id)}
              title={app.name}
            >
              <span className="text-xl">{app.icon}</span>
              {isOpen && (
                <div
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-1 rounded-full ${
                    isActive ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-[var(--text-secondary)]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1">
        <button
          className="w-10 h-10 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          <span className="text-xl">{theme === "dark" ? "☀️" : "🌙"}</span>
        </button>
        <button
          className="w-10 h-10 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
          title="Notifications"
        >
          <span className="text-xl">🔔</span>
        </button>
        <button
          className="w-10 h-10 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
          onClick={onToggleTray}
          title="System tray"
        >
          <span className="text-xl">📶</span>
        </button>
      </div>
    </div>
  );
}