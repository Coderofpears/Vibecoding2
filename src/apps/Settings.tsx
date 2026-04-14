"use client";

import { useState } from "react";
import { useTheme, ThemeMode, AccentColor, WALLPAPERS } from "../core/ThemeContext";
import { useWindows } from "../core/WindowContext";

interface SettingsProps {
  windowId?: string;
  onClose?: () => void;
}

export function Settings({ windowId, onClose }: SettingsProps) {
  const { theme, accent, wallpaper, setTheme, setAccent, setWallpaper } = useTheme();
  const [activeTab, setActiveTab] = useState<
    "system" | "appearance" | "users" | "login" | "apps" | "about"
  >("system");

  const tabs = [
    { id: "system", label: "System" },
    { id: "appearance", label: "Appearance" },
    { id: "users", label: "Users" },
    { id: "login", label: "Login" },
    { id: "apps", label: "Apps" },
    { id: "about", label: "About" },
  ] as const;

  const accentColors: AccentColor[] = ["blue", "purple", "red", "green", "orange", "teal"];

  return (
    <div className="flex h-full" style={{ background: "var(--surface)" }}>
      <div className="w-36 border-r" style={{ borderColor: "var(--border)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`w-full px-4 py-2 text-left text-sm ${
              activeTab === tab.id ? "bg-[var(--accent-light)]" : ""
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-6 overflow-auto">
        {activeTab === "system" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">System Information</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[var(--text-secondary)]">CPU</span>
                <div>VibeCode Core i9-14900K @ 5.8GHz</div>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">GPU</span>
                <div>VibeCode RTX 5090 24GB</div>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Memory</span>
                <div>32 GB DDR5</div>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Storage</span>
                <div>2 TB NVMe SSD</div>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Display Server</span>
                <div>Wayland</div>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Kernel</span>
                <div>6.8.0-vibecode</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "appearance" && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Appearance</h2>

            <div>
              <h3 className="text-sm font-medium mb-2">Theme</h3>
              <div className="flex gap-2">
                <button
                  className={`px-4 py-2 rounded ${
                    theme === "light" ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-hover)]"
                  }`}
                  onClick={() => setTheme("light")}
                >
                  Light
                </button>
                <button
                  className={`px-4 py-2 rounded ${
                    theme === "dark" ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-hover)]"
                  }`}
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-2">Accent Color</h3>
              <div className="flex gap-2">
                {accentColors.map((color) => (
                  <button
                    key={color}
                    className={`w-8 h-8 rounded-full ${
                      accent === color ? "ring-2 ring-offset-2 ring-[var(--accent)]" : ""
                    }`}
                    style={{ background: `var(--accent)` }}
                    onClick={() => setAccent(color)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-2">Wallpaper</h3>
              <div className="grid grid-cols-5 gap-2">
                {WALLPAPERS.map((wp, index) => (
                  <button
                    key={index}
                    className={`w-16 h-10 rounded ${
                      wallpaper === wp ? "ring-2 ring-[var(--accent)]" : ""
                    }`}
                    style={{ background: wp }}
                    onClick={() => setWallpaper(wp)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">User Accounts</h2>
            <div
              className="p-4 rounded flex items-center gap-3"
              style={{ background: "var(--surface-hover)" }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "var(--accent)", color: "white" }}
              >
                U
              </div>
              <div>
                <div className="font-medium">user</div>
                <div className="text-sm text-[var(--text-secondary)]">Standard User</div>
              </div>
            </div>
            <button className="px-4 py-2 rounded bg-[var(--accent)] text-white">
              Change Password
            </button>
          </div>
        )}

        {activeTab === "login" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Login Settings</h2>
            <label className="flex items-center gap-2">
              <input type="checkbox" />
              <span>Auto-login</span>
            </label>
            <button
              className="px-4 py-2 rounded bg-[var(--danger)] text-white"
              onClick={() => window.location.reload()}
            >
              Restart System
            </button>
          </div>
        )}

        {activeTab === "apps" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Installed Apps</h2>
            <div className="space-y-2">
              {[
                { name: "Terminal", pinned: true },
                { name: "File Explorer", pinned: true },
                { name: "Text Editor", pinned: true },
                { name: "Settings", pinned: false },
                { name: "Task Manager", pinned: false },
                { name: "Calculator", pinned: false },
                { name: "Vibe Coder", pinned: false },
                { name: "AI Assistant", pinned: false },
              ].map((app) => (
                <div
                  key={app.name}
                  className="p-3 rounded flex items-center justify-between"
                  style={{ background: "var(--surface-hover)" }}
                >
                  <span>{app.name}</span>
                  {app.pinned && (
                    <span className="text-xs text-[var(--text-secondary)]">Pinned</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "about" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">About VibeCode OS</h2>
            <div className="space-y-2 text-sm">
              <div>Version: 1.0.0</div>
              <div>Kernel: 6.8.0-vibecode</div>
              <div>Architecture: x86_64</div>
              <div>Desktop: VibeCode DE 1.0</div>
              <div>Shell: bash 5.2.21</div>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mt-4">
              VibeCode OS is a browser-based operating system that lets you experience a
              real Linux kernel in your browser through WebAssembly emulation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}