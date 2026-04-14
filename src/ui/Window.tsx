"use client";

import { useState, useRef, useEffect, ReactNode, ComponentType } from "react";
import { useWindows } from "../core/WindowContext";
import { useTheme } from "../core/ThemeContext";
import clsx from "clsx";

interface WindowProps {
  id: string;
  windowId?: string;
  children?: ReactNode;
  component?: ComponentType<{ windowId?: string; onClose?: () => void }>;
  onClose?: () => void;
}

export function Window({ id, windowId, children, onClose }: WindowProps) {
  const { updateWindow, focusWindow, minimizeWindow, maximizeWindow, restoreWindow, getWindow } = useWindows();
  const { theme } = useTheme();
  const win = getWindow(id);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDir, setResizeDir] = useState<string | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  useEffect(() => {
    if (!win) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        updateWindow(id, { x: e.clientX - dragOffset.current.x, y: e.clientY - dragOffset.current.y });
      }
      if (isResizing && resizeDir) {
        const dx = e.clientX - resizeStart.current.x;
        const dy = e.clientY - resizeStart.current.y;
        let newWidth = resizeStart.current.width;
        let newHeight = resizeStart.current.height;
        let newX = win.x;
        let newY = win.y;
        if (resizeDir.includes("e")) newWidth = Math.max(win.minWidth, resizeStart.current.width + dx);
        if (resizeDir.includes("w")) { newWidth = Math.max(win.minWidth, resizeStart.current.width - dx); newX = win.x + dx; }
        if (resizeDir.includes("s")) newHeight = Math.max(win.minHeight, resizeStart.current.height + dy);
        if (resizeDir.includes("n")) { newHeight = Math.max(win.minHeight, resizeStart.current.height - dy); newY = win.y + dy; }
        updateWindow(id, { width: newWidth, height: newHeight, x: newX, y: newY });
      }
    };
    const handleMouseUp = () => { setIsDragging(false); setIsResizing(false); setResizeDir(null); };
    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, resizeDir, id, updateWindow, win]);

  if (!win || win.isMinimized) return null;

  return (
    <div className={clsx("absolute flex flex-col overflow-hidden", win.isMaximized ? "left-0 top-0" : "", theme === "dark" ? "bg-[#2d2d2d]" : "bg-white", "shadow-lg rounded-lg", win.isFocused ? "ring-2 ring-[var(--accent)]" : "")}
      style={{ left: win.isMaximized ? 0 : win.x, top: win.isMaximized ? 0 : win.y, width: win.isMaximized ? "100vw" : win.width, height: win.isMaximized ? "calc(100vh - var(--taskbar-height))" : win.height, zIndex: win.zIndex }}
      onMouseDown={(e) => { if (!(e.target as HTMLElement).closest(".window-controls")) focusWindow(id); }}>
      <div className={clsx("h-[var(--titlebar-height)] flex items-center px-3 cursor-default select-none", theme === "dark" ? "bg-[#383838]" : "bg-gray-100")}
        onMouseDown={(e) => { if (!win.isMaximized) { setIsDragging(true); dragOffset.current = { x: e.clientX - win.x, y: e.clientY - win.y }; }}}
        onDoubleClick={() => win.isMaximized ? restoreWindow(id) : maximizeWindow(id)}>
        <span className="mr-2 text-sm">{win.icon}</span>
        <span className={clsx("flex-1 text-sm truncate", theme === "dark" ? "text-white" : "text-gray-800")}>{win.title}</span>
        <div className="window-controls flex items-center gap-1">
          <button className={clsx("w-8 h-8 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]", theme === "dark" ? "text-gray-300" : "text-gray-600")} onClick={(e) => { e.stopPropagation(); minimizeWindow(id); }}>─</button>
          <button className={clsx("w-8 h-8 flex items-center justify-center rounded hover:bg-[var(--surface-hover)]", theme === "dark" ? "text-gray-300" : "text-gray-600")} onClick={(e) => { e.stopPropagation(); win.isMaximized ? restoreWindow(id) : maximizeWindow(id); }}>{win.isMaximized ? "❐" : "□"}</button>
          <button className={clsx("w-8 h-8 flex items-center justify-center rounded hover:bg-red-500 hover:text-white", theme === "dark" ? "text-gray-300" : "text-gray-600")} onClick={(e) => { e.stopPropagation(); onClose?.(); }}>✕</button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-[var(--surface)]">{children}</div>
      {!win.isMaximized && <><div className="absolute top-0 left-0 w-2 h-full cursor-w-resize" /><div className="absolute top-0 right-0 w-2 h-full cursor-e-resize" /><div className="absolute top-0 left-0 w-full h-2 cursor-n-resize" /><div className="absolute bottom-0 left-0 w-full h-2 cursor-s-resize" /><div className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize" /><div className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize" /><div className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize" /><div className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize" /></>}
    </div>
  );
}