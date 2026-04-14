"use client";

import { useState, useEffect } from "react";

interface BootLine {
  text: string;
  color: string;
  delay: number;
}

const BIOS_LINES: BootLine[] = [
  { text: "VibeCode BIOS v2.0", color: "#ffffff", delay: 0 },
  { text: "Initializing CPU: VibeCode Core i9-14900K @ 5.8GHz ............... OK", color: "#00ff00", delay: 200 },
  { text: "Initializing Memory: 32768 MB DDR5 ............................... OK", color: "#00ff00", delay: 400 },
  { text: "Initializing GPU: VibeCode RTX 5090 24GB VRAM ................... OK", color: "#00ff00", delay: 600 },
  { text: "Detecting Storage: 2TB NVMe SSD ................................. OK", color: "#00ff00", delay: 800 },
  { text: "Initializing USB Controllers ..................................... OK", color: "#00ff00", delay: 1000 },
  { text: "Initializing Network: Intel AX211 WiFi 6E ........................ OK", color: "#00ff00", delay: 1200 },
  { text: "", color: "#ffffff", delay: 1400 },
  { text: "Press DEL to enter setup... (auto-skips)", color: "#888888", delay: 1600 },
];

const GRUB_LINES = [
  { text: "", color: "#000000", delay: 0 },
  { text: "┌─────────────────────────────────────────────┐", color: "#ffffff", delay: 100 },
  { text: "│  GNU GRUB  version 2.12                      │", color: "#ffffff", delay: 150 },
  { text: "│                                               │", color: "#ffffff", delay: 200 },
  { text: "│  *VibeCode OS  (Linux 6.8.0-vibecode)        │", color: "#00ff00", delay: 250 },
  { text: "│    VibeCode OS  (recovery mode)               │", color: "#ffffff", delay: 300 },
  { text: "│    Memory test (memtest86+)                   │", color: "#ffffff", delay: 350 },
  { text: "│                                               │", color: "#ffffff", delay: 400 },
  { text: "│  Use ↑↓ to select, ENTER to boot.             │", color: "#aaaaaa", delay: 450 },
  { text: "└─────────────────────────────────────────────┘", color: "#ffffff", delay: 500 },
];

const KERNEL_LINES = [
  { text: "[    0.000000] Linux version 6.8.0-vibecode (gcc 13.2.0) #1 SMP PREEMPT_DYNAMIC", color: "#ffffff", delay: 0 },
  { text: "[    0.000000] Command line: BOOT_IMAGE=/vmlinuz root=/dev/nvme0n1p2 ro quiet", color: "#cccccc", delay: 50 },
  { text: "[    0.012456] VibeCode Core i9-14900K CPU(s): 32 detected", color: "#00ff00", delay: 100 },
  { text: "[    0.045123] Memory: 32768MB RAM available", color: "#00ff00", delay: 150 },
  { text: "[    0.089234] ACPI: RSDP at 0x00000000000F0480", color: "#00ff00", delay: 200 },
  { text: "[    0.123456] PCI: Using configuration type 1 for base access", color: "#00ff00", delay: 250 },
  { text: "[    0.234567] usbcore: registered new device driver usb", color: "#89b4fa", delay: 300 },
  { text: "[    0.345678] EXT4-fs (nvme0n1p2): mounted filesystem with ordered data mode", color: "#00ff00", delay: 350 },
  { text: "[    0.456789] systemd[1]: Detected architecture x86-64.", color: "#89b4fa", delay: 400 },
  { text: "[    0.567890] systemd[1]: Set hostname to <vibecode>.", color: "#89b4fa", delay: 450 },
  { text: "[    0.678901] systemd[1]: Starting VibeCode Desktop Environment...", color: "#89b4fa", delay: 500 },
  { text: "[ OK ] Started System Logging Service.", color: "#00ff00", delay: 600 },
  { text: "[ OK ] Started Network Manager.", color: "#00ff00", delay: 700 },
  { text: "[ OK ] Reached target Graphical Interface.", color: "#00ff00", delay: 800 },
];

export function useBootSequence(onComplete: () => void) {
  const [phase, setPhase] = useState<"BIOS" | "GRUB" | "KERNEL" | "LOGIN" | "DESKTOP">("BIOS");
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);

  useEffect(() => {
    if (phase === "BIOS") {
      let delay = 0;
      BIOS_LINES.forEach((line) => {
        delay += line.delay;
        setTimeout(() => {
          setDisplayedLines((prev) => [...prev, line.text]);
        }, delay);
      });
      delay += 500;
      setTimeout(() => {
        setPhase("GRUB");
        setDisplayedLines([]);
      }, delay);
    } else if (phase === "GRUB") {
      let delay = 0;
      GRUB_LINES.forEach((line) => {
        delay += line.delay;
        setTimeout(() => {
          setDisplayedLines((prev) => [...prev, line.text]);
        }, delay);
      });
      delay += 1500;
      setTimeout(() => {
        setPhase("KERNEL");
        setDisplayedLines([]);
      }, delay);
    } else if (phase === "KERNEL") {
      let delay = 0;
      KERNEL_LINES.forEach((line) => {
        delay += line.delay;
        setTimeout(() => {
          setDisplayedLines((prev) => [...prev, line.text]);
        }, delay);
      });
      delay += 2000;
      setTimeout(() => {
        setPhase("LOGIN");
      }, delay);
    }
  }, [phase]);

  const skipToLogin = () => {
    setPhase("LOGIN");
    setDisplayedLines([]);
  };

  return { phase, displayedLines, skipToLogin, setPhase };
}

export function getCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getCurrentDate() {
  const now = new Date();
  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}