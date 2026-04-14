"use client";

import { useState, useEffect, useCallback } from "react";
import { ThemeProvider, useTheme } from "../core/ThemeContext";
import { WindowProvider, useWindows } from "../core/WindowContext";
import { DesktopProvider } from "../core/DesktopContext";
import { FileSystemProvider } from "../core/FileSystem";
import { AppRegistryProvider, useAppRegistry } from "../core/AppRegistry";
import { ContextMenuProvider } from "../core/ContextMenu";
import { Window } from "../ui/Window";
import { Desktop } from "../ui/DesktopIcon";
import { Taskbar } from "../ui/Taskbar";
import { StartMenu } from "../ui/StartMenu";
import { ContextMenuUI } from "../ui/ContextMenuUI";
import { BootScreen, LoginScreen } from "../ui/BootScreens";
import { Terminal } from "../apps/Terminal";
import { Settings } from "../apps/Settings";
import { FileExplorer } from "../apps/FileExplorer";
import { Calculator } from "../apps/Calculator";
import { TaskManager } from "../apps/TaskManager";
import { TextEditor } from "../apps/TextEditor";
import { VibeCoder } from "../apps/VibeCoder";
import { Assistant } from "../apps/Assistant";
import { RecycleBin } from "../apps/RecycleBin";

const APP_COMPONENTS: Record<string, React.ComponentType<{ windowId?: string; onClose?: () => void }>> = {
  terminal: Terminal,
  settings: Settings,
  files: FileExplorer,
  calculator: Calculator,
  taskmanager: TaskManager,
  editor: TextEditor,
  vibecoder: VibeCoder,
  assistant: Assistant,
  recycle: RecycleBin,
};

function DesktopOS() {
  const { wallpaper } = useTheme();
  const { windows, addWindow, removeWindow } = useWindows();
  const { getApp } = useAppRegistry();
  const [bootPhase, setBootPhase] = useState<"booting" | "login" | "desktop">("booting");
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem("vibecode-logged-in");
    if (loggedIn) {
      setBootPhase("desktop");
    } else {
      const timer = setTimeout(() => setBootPhase("login"), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleLogin = () => {
    setBootPhase("desktop");
  };

  const openApp = useCallback(
    (appId: string) => {
      const appDef = getApp(appId);
      if (!appDef) {
        addWindow(appId, appId.charAt(0).toUpperCase() + appId.slice(1), "");
        return;
      }
      addWindow(
        appId,
        appDef.name,
        appDef.icon,
        appDef.defaultWidth,
        appDef.defaultHeight,
        appDef.minWidth,
        appDef.minHeight
      );
    },
    [addWindow, getApp]
  );

  const closeWindow = (windowId: string) => {
    removeWindow(windowId);
  };

  if (bootPhase === "booting") {
    return <BootScreen onComplete={() => setBootPhase("login")} />;
  }

  if (bootPhase === "login") {
    return <LoginScreen onLogin={handleLogin} wallpaper={wallpaper} />;
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Desktop onOpenApp={openApp} />

      {windows.map((window) => {
        const Component = APP_COMPONENTS[window.appId];
        if (!Component) return null;
        return (
          <Window key={window.id} id={window.id} windowId={window.id} onClose={() => closeWindow(window.id)}>
            <Component windowId={window.id} onClose={() => closeWindow(window.id)} />
          </Window>
        );
      })}

      <Taskbar
        onToggleStartMenu={() => setStartMenuOpen(!startMenuOpen)}
        onToggleTray={() => setTrayOpen(!trayOpen)}
        onOpenApp={openApp}
      />

      <StartMenu isOpen={startMenuOpen} onClose={() => setStartMenuOpen(false)} onOpenApp={openApp} />

      <ContextMenuUI />
    </div>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <WindowProvider>
        <DesktopProvider>
          <FileSystemProvider>
            <AppRegistryProvider>
              <ContextMenuProvider>
                <DesktopOS />
              </ContextMenuProvider>
            </AppRegistryProvider>
          </FileSystemProvider>
        </DesktopProvider>
      </WindowProvider>
    </ThemeProvider>
  );
}