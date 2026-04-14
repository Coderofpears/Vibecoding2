"use client";

import { useState } from "react";
import { useFileSystem, FileNode } from "../core/FileSystem";
import { useTheme } from "../core/ThemeContext";

interface FileExplorerProps {
  windowId?: string;
  onClose?: () => void;
}

export function FileExplorer({ windowId, onClose }: FileExplorerProps) {
  const { theme } = useTheme();
  const { listDir, readFile, createFolder, deleteNode, renameNode, getNode } = useFileSystem();
  const [currentPath, setCurrentPath] = useState("/home/user");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);

  const items = listDir(currentPath);

  const navigateTo = (path: string) => {
    setCurrentPath(path);
    setSelectedFile(null);
  };

  const navigateUp = () => {
    const parts = currentPath.split("/").filter(Boolean);
    parts.pop();
    setCurrentPath(parts.length > 0 ? "/" + parts.join("/") : "/");
  };

  const handleDoubleClick = (item: FileNode) => {
    if (item.type === "directory") {
      navigateTo(currentPath + "/" + item.name);
    }
  };

  const getBreadcrumbs = () => {
    const parts = currentPath.split("/").filter(Boolean);
    const crumbs = [{ name: "Root", path: "/" }];
    let path = "";
    for (const part of parts) {
      path += "/" + part;
      crumbs.push({ name: part, path });
    }
    return crumbs;
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--surface)" }}>
      <div className="flex items-center gap-2 p-2 border-b" style={{ borderColor: "var(--border)" }}>
        <button className="p-2 rounded hover:bg-[var(--surface-hover)]" onClick={navigateUp} title="Back">
          ←
        </button>
        <div className="flex-1 flex items-center gap-1 px-2 py-1 rounded" style={{ background: "var(--surface-hover)" }}>
          {getBreadcrumbs().map((crumb, i) => (
            <span key={crumb.path}>
              {i > 0 && <span className="mx-1">/</span>}
              <button
                className="hover:underline"
                onClick={() => navigateTo(crumb.path)}
              >
                {crumb.name}
              </button>
            </span>
          ))}
        </div>
        <button
          className={`p-2 rounded ${viewMode === "grid" ? "bg-[var(--accent-light)]" : "hover:bg-[var(--surface-hover)]"}`}
          onClick={() => setViewMode("grid")}
        >
          ⊞
        </button>
        <button
          className={`p-2 rounded ${viewMode === "list" ? "bg-[var(--accent-light)]" : "hover:bg-[var(--surface-hover)]"}`}
          onClick={() => setViewMode("list")}
        >
          ☰
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-36 border-r p-2" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-semibold mb-2 text-[var(--text-secondary)]">Places</div>
          {["/home/user", "/home/user/Desktop", "/home/user/Documents", "/home/user/Downloads"].map((path) => (
            <button
              key={path}
              className={`w-full text-left px-2 py-1 rounded text-sm ${
                currentPath === path ? "bg-[var(--accent-light)]" : "hover:bg-[var(--surface-hover)]"
              }`}
              onClick={() => navigateTo(path)}
            >
              {path.split("/").pop()}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-2">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-6 gap-2">
              {items.map((item) => (
                <button
                  key={item.name}
                  className={`flex flex-col items-center p-2 rounded ${
                    selectedFile === item.name ? "bg-[var(--accent-light)]" : "hover:bg-[var(--surface-hover)]"
                  }`}
                  onClick={() => setSelectedFile(item.name)}
                  onDoubleClick={() => handleDoubleClick(item)}
                >
                  <span className="text-3xl">{item.type === "directory" ? "📁" : "📄"}</span>
                  <span className="text-xs text-center truncate w-full">{item.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--text-secondary)]">
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Size</th>
                  <th className="pb-2">Modified</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.name}
                    className={`cursor-pointer ${
                      selectedFile === item.name ? "bg-[var(--accent-light)]" : ""
                    }`}
                    onClick={() => setSelectedFile(item.name)}
                    onDoubleClick={() => handleDoubleClick(item)}
                  >
                    <td className="py-1">
                      <span className="mr-2">{item.type === "directory" ? "📁" : "📄"}</span>
                      {item.name}
                    </td>
                    <td className="py-1">{item.size || "-"}</td>
                    <td className="py-1">
                      {new Date(item.modifiedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="p-2 border-t text-xs" style={{ borderColor: "var(--border)" }}>
        {items.length} items | {currentPath}
      </div>
    </div>
  );
}