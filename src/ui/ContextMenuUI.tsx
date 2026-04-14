"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "../core/ThemeContext";
import { useContextMenu } from "../core/ContextMenu";

export function ContextMenuUI() {
  const { isOpen, x, y, items, closeMenu } = useContextMenu();
  const { theme } = useTheme();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, closeMenu]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [closeMenu]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed min-w-[180px] py-1 rounded shadow-lg context-menu-enter z-50"
      style={{
        left: Math.min(x, window.innerWidth - 200),
        top: Math.min(y, window.innerHeight - 200),
        background: theme === "dark" ? "#2d2d2d" : "#ffffff",
        border: theme === "dark" ? "1px solid #404040" : "1px solid #e0e0e0",
      }}
    >
      {items.map((item, index) =>
        item.separator ? (
          <div
            key={index}
            className="my-1 border-t"
            style={{ borderColor: "var(--border)" }}
          />
        ) : (
          <button
            key={index}
            className="w-full px-3 py-1.5 text-left text-sm hover:bg-[var(--surface-hover)] disabled:opacity-50"
            style={{ color: theme === "dark" ? "#ffffff" : "#1a1a1a" }}
            onClick={() => {
              item.onClick?.();
              closeMenu();
            }}
            disabled={item.disabled}
          >
            {item.label}
          </button>
        )
      )}
    </div>
  );
}