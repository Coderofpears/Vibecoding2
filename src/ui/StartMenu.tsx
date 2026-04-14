"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "../core/ThemeContext";
import { useAppRegistry } from "../core/AppRegistry";

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApp: (appId: string) => void;
}

export function StartMenu({ isOpen, onClose, onOpenApp }: StartMenuProps) {
  const { theme } = useTheme();
  const { apps, registeredApps } = useAppRegistry();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"pinned" | "all">("pinned");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  if (!isOpen) return null;

  const allApps = [...apps, ...registeredApps];
  const pinnedApps = allApps.filter((a) => a.pinned);
  const filteredApps = search
    ? allApps.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div
      ref={menuRef}
      className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[600px] max-h-[500px] overflow-hidden rounded-lg shadow-2xl start-menu-enter"
      style={{
        background: theme === "dark" ? "rgba(45, 45, 45, 0.95)" : "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(20px)",
        border: theme === "dark" ? "1px solid #404040" : "1px solid #e0e0e0",
      }}
    >
      <div className="p-4 pb-2">
        <input
          type="text"
          placeholder="Search apps..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-2 rounded-lg text-sm outline-none"
          style={{
            background: theme === "dark" ? "#383838" : "#f0f0f0",
            color: theme === "dark" ? "#ffffff" : "#1a1a1a",
          }}
        />
      </div>

      <div className="flex px-4 pb-2 gap-2">
        <button
          className={`px-3 py-1 rounded text-sm ${
            activeTab === "pinned"
              ? "bg-[var(--accent)] text-white"
              : theme === "dark"
              ? "text-gray-300"
              : "text-gray-600"
          }`}
          onClick={() => setActiveTab("pinned")}
        >
          Pinned
        </button>
        <button
          className={`px-3 py-1 rounded text-sm ${
            activeTab === "all"
              ? "bg-[var(--accent)] text-white"
              : theme === "dark"
              ? "text-gray-300"
              : "text-gray-600"
          }`}
          onClick={() => setActiveTab("all")}
        >
          All Apps
        </button>
      </div>

      <div className="p-4 overflow-auto max-h-[350px]">
        {search ? (
          <div className="grid grid-cols-6 gap-2">
            {filteredApps.map((app) => (
              <button
                key={app.id}
                className="flex flex-col items-center gap-1 p-2 rounded hover:bg-[var(--surface-hover)]"
                onClick={() => {
                  onOpenApp(app.id);
                  onClose();
                }}
              >
                <span className="text-2xl">{app.icon}</span>
                <span className="text-xs text-center truncate w-full">{app.name}</span>
              </button>
            ))}
          </div>
        ) : activeTab === "pinned" ? (
          <div className="grid grid-cols-6 gap-2">
            {pinnedApps.map((app) => (
              <button
                key={app.id}
                className="flex flex-col items-center gap-1 p-2 rounded hover:bg-[var(--surface-hover)]"
                onClick={() => {
                  onOpenApp(app.id);
                  onClose();
                }}
              >
                <span className="text-2xl">{app.icon}</span>
                <span className="text-xs text-center truncate w-full">{app.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-2">
            {allApps
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((app) => (
                <button
                  key={app.id}
                  className="flex flex-col items-center gap-1 p-2 rounded hover:bg-[var(--surface-hover)]"
                  onClick={() => {
                    onOpenApp(app.id);
                    onClose();
                  }}
                >
                  <span className="text-2xl">{app.icon}</span>
                  <span className="text-xs text-center truncate w-full">{app.name}</span>
                </button>
              ))}
          </div>
        )}
      </div>

      <div
        className="p-4 flex items-center justify-between border-t"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
            style={{ background: "var(--accent)", color: "white" }}
          >
            U
          </div>
          <span className="text-sm">user</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
            title="Restart"
            onClick={() => window.location.reload()}
          >
            <span>🔄</span>
          </button>
          <button
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]"
            title="Shutdown"
            onClick={() => {}}
          >
            <span>⏻</span>
          </button>
        </div>
      </div>
    </div>
  );
}