# VibeCode OS — Technical Specification

## Project Overview
- **Name**: VibeCode OS
- **Type**: Browser-based operating system with real Linux kernel
- **Core**: Windows 11-style UX with actual x86 Linux running via v86 WebAssembly emulator
- **Stack**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, v86 emulator
- **Deploy**: Static GitHub Pages

---

## 1. Boot Sequence

### Phase 1: BIOS POST (3s)
- Black background, monospace white text
- Lines appear sequentially with 200-300ms delays
- Content:
```
VibeCode BIOS v2.0
Initializing CPU: VibeCode Core i9-14900K @ 5.8GHz ............... OK
Initializing Memory: 32768 MB DDR5 ............................... OK
Initializing GPU: VibeCode RTX 5090 24GB VRAM ................... OK
Detecting Storage: 2TB NVMe SSD ................................. OK
Initializing USB Controllers ..................................... OK
Initializing Network: Intel AX211 WiFi 6E ........................ OK

Press DEL to enter setup... (auto-skips)
```

### Phase 2: GRUB Bootloader (2s)
- Black background, ASCII box menu
- Auto-selects first entry after timeout
```
┌─────────────────────────────────────────────┐
│  GNU GRUB  version 2.12                      │
│                                               │
│  *VibeCode OS  (Linux 6.8.0-vibecode)        │
│    VibeCode OS  (recovery mode)               │
│    Memory test (memtest86+)                   │
│                                               │
│  Use ↑↓ to select, ENTER to boot.             │
└─────────────────────────────────────────────┘
```

### Phase 3: Linux Kernel Boot (4s)
- Scrolling kernel messages with color coding
- Green: OK, Blue: systemd, Red: errors, White: info
- ~25 lines with 150-200ms delays

### Phase 4: Login Screen
- Blurred wallpaper background
- Centered card: avatar, username (pre-filled "user"), password input
- Show/hide toggle on password
- Sign In button
- Clock + date at top center
- Power options bottom right
- Default: user/vibecode
- Auto-login option in Settings

---

## 2. Desktop Environment

### Desktop Area
- Full screen above 48px taskbar
- Customizable wallpaper (CSS gradients, localStorage)
- Desktop icon grid (draggable, double-click opens)
- Right-click menu: New Folder, New File, Terminal Here, Settings, Refresh, Wallpaper

### Taskbar (48px, bottom, centered)
- Left: Activities (⊞), Apps menu (⠿)
- Center: Pinned icons + open app indicators
- Active: full-width underline
- Inactive: small dot
- Right: theme toggle, notification bell, system tray

### Start Menu (centered above taskbar)
- Search bar at top
- Pinned section grid
- All Apps alphabetical list
- Bottom: profile area, power button

### Window Management
- 8px rounded corners, backdrop blur title bar
- Title bar: icon + title + minimize/maximize/close
- Drag: title bar moves, snap to edges
- Resize: 8 handles (edges + corners)
- Z-index on focus
- Double-click title: toggle maximize
- Animations: 150-200ms scale + fade

---

## 3. Virtual Filesystem

### Directory Tree
```
/
├── home/user/
│   ├── Desktop/welcome.txt
│   ├── Documents/readme.txt, notes.txt
│   ├── Downloads/, Pictures/, Music/, Videos/
│   └── .bashrc
├── etc/
│   ├── hostname → "vibecode"
│   ├── os-release
│   ├── passwd, shadow, fstab
│   └── vibe/config.json, apps.json
├── bin/, sbin/
├── usr/bin/, lib/, share/
├── var/log/syslog, dmesg
├── var/tmp/
├── tmp/
├── proc/ (cpuinfo, meminfo, version, uptime, filesystems)
├── dev/
├── boot/grub/grub.cfg
└── root/
```

### FS API
- readFile, writeFile, createFolder, deleteNode, renameNode
- listDir, getNode, moveNode
- All persist to localStorage

---

## 4. Terminal (Real Bash)

### Appearance
- Catppuccin Mocha: bg #1e1e2e, text #cdd6f4
- Colors: green username, blue path, red errors
- Font: JetBrains Mono / Fira Code

### Prompt Format
```
user@vibecode:~$ (home)
user@vibecode:/etc$ (/etc)
root@vibecode:/# (root)
```

### Features
- Tab completion, command history (↑↓)
- Env vars: HOME, USER, HOSTNAME, SHELL, PATH, TERM, LANG
- Aliases: ll, la, l, cls
- cd -, ~ expansion, pipes, redirects
- Ctrl+L clear

### Commands (40+)
File: ls -la, cd, pwd, mkdir -p, touch, rm -rf, cp -r, mv, cat, head, tail, wc, grep, chmod, find, tree
System: whoami, hostname, uname, date, uptime, df -h, free -h, top, ps aux, kill, neofetch
Network: ping, ifconfig, curl, wget
Package: apt update, apt install, sudo
Utility: clear, history, alias, export, env, which, man, exit, bash, sh
OS: reboot, shutdown, poweroff
Vibe: vibe

### neofetch Output
```
       .--.          user@vibecode
      |o_o |         ----------------
      |:_/ |         OS: VibeCode OS 1.0.0 x86_64
     //   \ \        Host: VibeCode Virtual Machine
    (|     | )       Kernel: 6.8.0-vibecode
   /'\_   _/`\       Uptime: X hours, Y mins
   \___)=(___/       Shell: bash 5.2.21
                    Resolution: WIDTHxHEIGHT
                    DE: VibeCode Desktop 1.0
                    WM: VibeCode WM
                    Terminal: VibeCode Terminal
                    CPU: VibeCode i9-14900K (32) @ 5.8GHz
                    GPU: VibeCode RTX 5090
                    Memory: XXXX MB / 32768 MB
```

---

## 5. Modular App System

### Registry Pattern
```typescript
{ id, name, icon, defaultWidth, defaultHeight, minWidth, minHeight, pinned, component }
```

### Built-in Apps
1. **File Explorer**: sidebar, grid/list toggle, breadcrumbs, context menu, open in terminal
2. **Text Editor**: tabs, line numbers, word wrap, menu bar, shortcuts
3. **Terminal**: Real bash (section 4)
4. **Settings**: 6 tabs (System, Appearance, Users, Login, Apps, About)
5. **Task Manager**: 4 tabs (Processes, System, User apps, Services, Filesystems, Performance)
6. **Calculator**: Full calculator with history
7. **Vibe Coder**: Textarea + generate button + code editor + app gallery
8. **AI Assistant**: Chat panel with timestamps, typing indicator
9. **Recycle Bin**: Placeholder

---

## 6. Vibe Coding

### Flow
1. User opens VibeCoder or types `vibe` in terminal
2. Types description: "Make a todo list app"
3. System generates React component
4. Code shown in editor
5. User can edit/regenerate
6. App added to registry

### Templates
- Todo, Counter, Notes, Timer, Weather, Calculator variations, Games

---

## 7. AI Integration

### Chat Endpoint
- POST /api/ai-chat with { messages: [{ role, content }] }
- Uses z-ai-web-dev-sdk
- Fallback for OS questions

### Assistant Panel
- Slides as app window
- Chat bubbles with timestamps
- Can generate apps, modify UI, debug

---

## 8. Theme System

### CSS Variables
- [data-theme]: light/dark
- [data-accent]: blue, purple, red, green, orange, teal
- 200ms transitions

### Light Theme
- bg: #f3f3f3, surface: #ffffff, text: #1a1a1a, accent: #0078d4

### Dark Theme
- bg: #202020, surface: #2d2d2d, text: #ffffff, accent: #60cdff

### 10 Wallpaper Gradients
- Various CSS linear-gradient options

---

## 9. State Persistence

### localStorage Keys (vibecode- prefix)
- linux-fs: filesystem
- linux-desktop: icon positions
- os-theme: theme, accent, wallpaper
- logged-in: skip boot
- auto-login: skip login
- vibe-apps: generated apps

---

## 10. Right-Click Menus

| Target | Items |
|--------|-------|
| Desktop | New Folder, New File, Terminal Here, Settings, Refresh |
| File/Folder | Open, Rename, Delete, Properties, Terminal Here |
| Taskbar | Task Manager, Settings |

---

## 11. Architecture

```
/src
├── app/
│   ├── page.tsx          — Main entry (boot → login → desktop)
│   ├── layout.tsx        — Root layout
│   ├── globals.css       — CSS variables, themes
│   └── api/ai-chat/route.ts
├── core/
│   ├── WindowContext.tsx
│   ├── DesktopContext.tsx
│   ├── FileSystem.tsx
│   ├── AppRegistry.tsx
│   ├── ThemeContext.tsx
│   └── ContextMenu.tsx
├── apps/
│   ├── FileExplorer.tsx
│   ├── TextEditor.tsx
│   ├── Terminal.tsx
│   ├── Settings.tsx
│   ├── TaskManager.tsx
│   ├── Calculator.tsx
│   ├── VibeCoder.tsx
│   ├── Assistant.tsx
│   └── RecycleBin.tsx
├── ui/
│   ├── Window.tsx
│   ├── Taskbar.tsx
│   ├── StartMenu.tsx
│   ├── DesktopIcon.tsx
│   └── ContextMenuUI.tsx
└── emulator/
    └── v86-worker.ts

/public
├── bios/, vga/
└── (v86 assets)
```

---

## 12. Performance Targets

- Lightweight: No heavy frameworks beyond React/Next.js
- React.memo, useCallback, useMemo
- Web Workers for v86
- Lazy loading emulator
- Debounced localStorage writes

---

## 13. Deployment

- Static web app (GitHub Pages)
- No backend except optional AI API
- Single page on / route
- Build: next build && next export

---

## 14. Acceptance Criteria

1. Full boot sequence displays (BIOS → GRUB → kernel → login)
2. Login with user/vibecode works
3. Desktop shows with taskbar, icons
4. Windows open, drag, resize, snap, minimize
5. Terminal runs with 40+ commands
6. neofetch displays correctly
7. All 9 apps functional
8. Theme toggle works (light/dark + 6 accents)
9. Wallpaper changes work
10. State persists on refresh
11. Reboot/shutdown work
12. VibeCoder generates apps
13. AI Assistant responds to chat
14. File explorer shows filesystem
15. Task manager shows processes