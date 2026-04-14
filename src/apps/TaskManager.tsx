"use client";

import { useState } from "react";
import { useWindows } from "../core/WindowContext";

interface TaskManagerProps {
  windowId?: string;
  onClose?: () => void;
}

const PROCESSES = [
  { pid: 1, user: "root", cpu: 0.0, mem: 0.1, command: "systemd", status: "running" },
  { pid: 256, user: "root", cpu: 0.0, mem: 0.2, command: "systemd-journald", status: "running" },
  { pid: 300, user: "root", cpu: 0.0, mem: 0.1, command: "NetworkManager", status: "running" },
  { pid: 350, user: "root", cpu: 0.0, mem: 0.1, command: "dbus-daemon", status: "running" },
  { pid: 512, user: "user", cpu: 0.1, mem: 0.5, command: "vibe-desktop", status: "running" },
  { pid: 700, user: "user", cpu: 0.0, mem: 0.2, command: "vibe-terminal", status: "running" },
  { pid: 701, user: "user", cpu: 0.0, mem: 0.2, command: "vibe-filemanager", status: "running" },
  { pid: 702, user: "user", cpu: 0.0, mem: 0.1, command: "vibe-settings", status: "running" },
  { pid: 800, user: "user", cpu: 5.2, mem: 2.1, command: "chrome", status: "running" },
  { pid: 900, user: "user", cpu: 1.0, mem: 0.5, command: "ps aux", status: "running" },
];

const SERVICES = [
  { name: "systemd", status: "running", active: "active" },
  { name: "NetworkManager", status: "running", active: "active" },
  { name: "dbus", status: "running", active: "active" },
  { name: "systemd-journald", status: "running", active: "active" },
  { name: "systemd-udevd", status: "running", active: "active" },
  { name: "pulseaudio", status: "stopped", active: "inactive" },
  { name: "cron", status: "stopped", active: "inactive" },
  { name: "fail-daemon", status: "failed", active: "failed" },
];

export function TaskManager({ windowId, onClose }: TaskManagerProps) {
  const { windows } = useWindows();
  const [activeTab, setActiveTab] = useState<"processes" | "services" | "performance">(
    "processes"
  );

  const tabs = [
    { id: "processes", label: "Processes" },
    { id: "services", label: "Services" },
    { id: "performance", label: "Performance" },
  ] as const;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "text-green-500";
      case "stopped":
        return "text-gray-500";
      case "failed":
        return "text-red-500";
      default:
        return "";
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--surface)" }}>
      <div className="flex border-b" style={{ borderColor: "var(--border)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`px-4 py-2 text-sm ${
              activeTab === tab.id
                ? "border-b-2 border-[var(--accent)]"
                : ""
            }`}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        {activeTab === "processes" && (
          <table className="w-full text-sm">
            <thead className="sticky top-0" style={{ background: "var(--surface)" }}>
              <tr className="text-left text-[var(--text-secondary)]">
                <th className="px-2 py-1">PID</th>
                <th className="px-2 py-1">User</th>
                <th className="px-2 py-1">CPU %</th>
                <th className="px-2 py-1">Memory %</th>
                <th className="px-2 py-1">Command</th>
                <th className="px-2 py-1">Status</th>
              </tr>
            </thead>
            <tbody>
              {PROCESSES.map((proc) => (
                <tr key={proc.pid} className="hover:bg-[var(--surface-hover)]">
                  <td className="px-2 py-1">{proc.pid}</td>
                  <td className="px-2 py-1">{proc.user}</td>
                  <td className="px-2 py-1">{proc.cpu}</td>
                  <td className="px-2 py-1">{proc.mem}</td>
                  <td className="px-2 py-1">{proc.command}</td>
                  <td className={`px-2 py-1 ${getStatusColor(proc.status)}`}>
                    {proc.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "services" && (
          <table className="w-full text-sm">
            <thead className="sticky top-0" style={{ background: "var(--surface)" }}>
              <tr className="text-left text-[var(--text-secondary)]">
                <th className="px-2 py-1">Service</th>
                <th className="px-2 py-1">Status</th>
                <th className="px-2 py-1">Active</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((svc) => (
                <tr key={svc.name} className="hover:bg-[var(--surface-hover)]">
                  <td className="px-2 py-1">{svc.name}</td>
                  <td className={`px-2 py-1 ${getStatusColor(svc.status)}`}>
                    {svc.status}
                  </td>
                  <td className="px-2 py-1">{svc.active}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "performance" && (
          <div className="p-4 space-y-4">
            <div>
              <div className="text-sm mb-1">CPU Usage</div>
              <div className="h-4 rounded overflow-hidden" style={{ background: "var(--surface-hover)" }}>
                <div
                  className="h-full transition-all"
                  style={{ width: "12%", background: "var(--accent)" }}
                />
              </div>
              <div className="text-xs text-[var(--text-secondary)]">12% used of 3200%</div>
            </div>

            <div>
              <div className="text-sm mb-1">Memory Usage</div>
              <div className="h-4 rounded overflow-hidden" style={{ background: "var(--surface-hover)" }}>
                <div
                  className="h-full transition-all"
                  style={{ width: "48%", background: "var(--accent)" }}
                />
              </div>
              <div className="text-xs text-[var(--text-secondary)]">16384 MB used of 32768 MB</div>
            </div>

            <div>
              <div className="text-sm mb-1">Disk Usage</div>
              <div className="h-4 rounded overflow-hidden" style={{ background: "var(--surface-hover)" }}>
                <div
                  className="h-full transition-all"
                  style={{ width: "6%", background: "var(--accent)" }}
                />
              </div>
              <div className="text-xs text-[var(--text-secondary)]">1.2 GB used of 20 GB</div>
            </div>

            <div className="pt-4">
              <div className="text-sm mb-2">System Load</div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded" style={{ background: "var(--surface-hover)" }}>
                  <div className="text-xs text-[var(--text-secondary)]">1 min</div>
                  <div>0.12</div>
                </div>
                <div className="p-2 rounded" style={{ background: "var(--surface-hover)" }}>
                  <div className="text-xs text-[var(--text-secondary)]">5 min</div>
                  <div>0.15</div>
                </div>
                <div className="p-2 rounded" style={{ background: "var(--surface-hover)" }}>
                  <div className="text-xs text-[var(--text-secondary)]">15 min</div>
                  <div>0.08</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}