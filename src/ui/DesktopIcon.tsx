"use client";

import { useState } from "react";
import { useDesktop, DesktopIcon } from "../core/DesktopContext";
import { useTheme } from "../core/ThemeContext";
import { useContextMenu } from "../core/ContextMenu";

interface DesktopIconProps {
  icon: DesktopIcon;
  onOpen: (appId: string) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

function DesktopIconComponent({ icon, onOpen, onContextMenu }: DesktopIconProps) {
  const { theme } = useTheme();
  const { selectedIcon, selectIcon, moveIcon } = useDesktop();
  const [isDragging, setIsDragging] = useState(false);
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    selectIcon(icon.id);
    setIsDragging(true);
    setDragPos({ x: e.clientX - icon.x, y: e.clientY - icon.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      moveIcon(icon.id, e.clientX - dragPos.x, e.clientY - dragPos.y);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDoubleClick = () => {
    onOpen(icon.appId);
  };

  return (
    <div
      className={`absolute flex flex-col items-center w-20 p-2 cursor-pointer rounded transition-colors ${
        selectedIcon === icon.id ? "bg-[var(--accent-light)]" : ""
      }`}
      style={{ left: icon.x, top: icon.y, color: theme === "dark" ? "#ffffff" : "#1a1a1a" }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onContextMenu={onContextMenu}
    >
      <span className="text-4xl mb-1">{icon.icon}</span>
      <span className="text-xs text-center truncate w-full">{icon.name}</span>
    </div>
  );
}

export function Desktop({ onOpenApp }: { onOpenApp: (appId: string) => void }) {
  const { theme, wallpaper } = useTheme();
  const { icons, selectedIcon, selectIcon } = useDesktop();
  const { openMenu } = useContextMenu();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    openMenu(e.clientX, e.clientY, [
      { label: "New Folder", onClick: () => {} },
      { label: "New File", onClick: () => {} },
      { label: "separator" },
      { label: "Open Terminal Here", onClick: () => onOpenApp("terminal") },
      { label: "separator" },
      { label: "Settings", onClick: () => onOpenApp("settings") },
      { label: "Refresh", onClick: () => window.location.reload() },
    ]);
  };

  const handleDesktopClick = () => {
    selectIcon(null);
  };

  return (
    <div
      className="h-full w-full overflow-hidden"
      style={{ background: wallpaper }}
      onClick={handleDesktopClick}
      onContextMenu={handleContextMenu}
    >
      {icons.map((icon) => (
        <DesktopIconComponent
          key={icon.id}
          icon={icon}
          onOpen={onOpenApp}
          onContextMenu={handleContextMenu}
        />
      ))}
    </div>
  );
}