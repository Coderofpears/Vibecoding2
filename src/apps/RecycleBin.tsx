"use client";

import { useTheme } from "../core/ThemeContext";

interface RecycleBinProps {
  windowId?: string;
  onClose?: () => void;
}

export function RecycleBin({ windowId, onClose }: RecycleBinProps) {
  const { theme } = useTheme();

  return (
    <div className="flex flex-col items-center justify-center h-full p-8" style={{ background: "var(--surface)" }}>
      <div className="text-8xl mb-4">🗑️</div>
      <h2 className="text-xl font-semibold mb-2">Recycle Bin</h2>
      <p className="text-center text-[var(--text-secondary)]">
        Recycle Bin is empty.
        <br />
        Deleted files will appear here.
      </p>
    </div>
  );
}