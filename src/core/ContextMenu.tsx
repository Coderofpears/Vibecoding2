"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface MenuItem {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  separator?: boolean;
}

interface ContextMenuType {
  isOpen: boolean;
  x: number;
  y: number;
  items: MenuItem[];
  target: string | null;
  openMenu: (x: number, y: number, items: MenuItem[], target?: string) => void;
  closeMenu: () => void;
}

const ContextMenuContext = createContext<ContextMenuType | null>(null);

export function ContextMenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [target, setTarget] = useState<string | null>(null);

  const openMenu = useCallback(
    (newX: number, newY: number, newItems: MenuItem[], newTarget?: string) => {
      setX(newX);
      setY(newY);
      setItems(newItems);
      setTarget(newTarget || null);
      setIsOpen(true);
    },
    []
  );

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ContextMenuContext.Provider value={{ isOpen, x, y, items, target, openMenu, closeMenu }}>
      {children}
    </ContextMenuContext.Provider>
  );
}

export function useContextMenu() {
  const context = useContext(ContextMenuContext);
  if (!context) throw new Error("useContextMenu must be used within ContextMenuProvider");
  return context;
}