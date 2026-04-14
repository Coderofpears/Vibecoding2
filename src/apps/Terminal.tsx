"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useFileSystem, FileNode } from "../core/FileSystem";
import { useTheme } from "../core/ThemeContext";

interface TerminalProps {
  windowId?: string;
  onClose?: () => void;
}

interface CommandHistory {
  command: string;
  output: string;
}

const NEOFETCH_ART = `
       .--.          user@vibecode
      |o_o |         ----------------
      |:_/ |         OS: VibeCode OS 1.0.0 x86_64
     //   \\ \\        Host: VibeCode Virtual Machine
    (|     | )       Kernel: 6.8.0-vibecode
   /'\\_   _/\`\\       Uptime: 0 hours, 0 mins
   \\___)=(___/       Shell: bash 5.2.21
                    Resolution: ${typeof window !== "undefined" ? window.innerWidth + "x" + window.innerHeight : "1920x1080"}
                    DE: VibeCode Desktop 1.0
                    WM: VibeCode WM
                    Terminal: VibeCode Terminal
                    CPU: VibeCode i9-14900K (32) @ 5.8GHz
                    GPU: VibeCode RTX 5090
                    Memory: 16384 MB / 32768 MB`;

export function Terminal({ windowId, onClose }: TerminalProps) {
  const { theme } = useTheme();
  const { readFile, writeFile, createFolder, deleteNode, listDir, getNode, renameNode, moveNode } =
    useFileSystem();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<CommandHistory[]>([]);
  const [currentDir, setCurrentDir] = useState("/home/user");
  const [previousDir, setPreviousDir] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [hostname, setHostname] = useState("vibecode");
  const [username, setUsername] = useState("user");
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!getNode("/etc/hostname")) {
      writeFile("/etc/hostname", "vibecode");
    }
  }, []);

  const scrollToBottom = () => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const getPath = (path: string): string => {
    if (path.startsWith("~")) {
      return "/home/user" + path.slice(1);
    }
    if (path.startsWith("/")) {
      return path;
    }
    if (currentDir === "/") {
      return "/" + path;
    }
    return currentDir + "/" + path;
  };

  const parseOutput = (node: FileNode, showHidden: boolean = false): string => {
    if (!node.children) return "";
    const children = showHidden
      ? node.children
      : node.children.filter((c) => !c.name.startsWith("."));
    return children
      .map((c) => {
        const type = c.type === "directory" ? "d" : "-";
        const perms = "rwxr-xr-x";
        const size = c.size || 4096;
        const date = new Date(c.modifiedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
        return `${type}${perms}  2 user user ${size.toString().padStart(5)} ${date} ${c.name}`;
      })
      .join("\n");
  };

  const executeCommand = useCallback(
    (cmd: string): string => {
      const parts = cmd.trim().split(/\s+/);
      const command = parts[0];
      const args = parts.slice(1);
      const output: string[] = [];

      switch (command) {
        case "":
          return "";

        case "clear":
          setHistory([]);
          return "";

        case "ls":
          const showAll = args.includes("-a") || args.includes("-la") || args.includes("-al");
          const showLong = args.includes("-l") || args.includes("-la") || args.includes("-al");
          const target = args.find((a) => !a.startsWith("-")) || ".";
          const path = getPath(target);
          const node = getNode(path);
          if (!node) return `ls: cannot access '${target}': No such file or directory`;
          if (node.type === "file") {
            return node.name;
          }
          const result = parseOutput(node, showAll);
          return result || "";

        case "cd":
          const targetDir = args[0] || "~";
          if (targetDir === "-") {
            if (previousDir) {
              setPreviousDir(currentDir);
              setCurrentDir(previousDir);
              return "";
            }
            return "cd: OLDPWD not set";
          }
          const newPath = getPath(targetDir);
          const newNode = getNode(newPath);
          if (!newNode) return `cd: ${targetDir}: No such file or directory`;
          if (newNode.type !== "directory")
            return `cd: ${targetDir}: Not a directory`;
          setPreviousDir(currentDir);
          setCurrentDir(newPath);
          return "";

        case "pwd":
          return currentDir;

        case "mkdir":
          if (args.length === 0) return "mkdir: missing operand";
          const createDir = getPath(args[0]);
          const parent = createDir.substring(0, createDir.lastIndexOf("/"));
          if (parent && !getNode(parent)) {
            createFolder(parent);
          }
          if (createFolder(createDir)) {
            return "";
          }
          return `mkdir: cannot create directory '${args[0]}': File exists`;

        case "touch":
          if (args.length === 0) return "touch: missing file operand";
          const filePath = getPath(args[0]);
          if (writeFile(filePath, "")) {
            return "";
          }
          return `touch: cannot touch '${args[0]}': Permission denied`;

        case "cat":
          if (args.length === 0) return "cat: missing file operand";
          const catPath = getPath(args[0]);
          const content = readFile(catPath);
          if (content === null) return `cat: ${args[0]}: No such file or directory`;
          return content;

        case "rm":
          if (args.length === 0) return "rm: missing operand";
          const rmPath = getPath(args[0]);
          if (args[0].startsWith("-r") || args[0].startsWith("-rf")) {
            if (deleteNode(rmPath, true)) {
              return "";
            }
            return `rm: cannot remove '${args[1]}': No such file or directory`;
          }
          if (deleteNode(rmPath)) {
            return "";
          }
          return `rm: cannot remove '${args[0]}': No such file or directory`;

        case "mv":
          if (args.length < 2) return "mv: missing destination operand";
          const fromPath = getPath(args[0]);
          const toPath = getPath(args[1]);
          if (moveNode(fromPath, toPath)) {
            return "";
          }
          return `mv: cannot move '${args[0]}': No such file or directory`;

        case "cp":
          if (args.length < 2) return "cp: missing destination file operand";
          const cpSrc = getPath(args[args.length - 2]);
          const cpDst = getPath(args[args.length - 1]);
          const cpContent = readFile(cpSrc);
          if (cpContent === null) return `cp: cannot stat '${args[0]}': No such file or directory`;
          if (writeFile(cpDst, cpContent)) {
            return "";
          }
          return `cp: cannot copy '${args[0]}': Permission denied`;

        case "whoami":
          return username;

        case "hostname":
          if (args.length > 0) {
            const newHostname = args[0];
            writeFile("/etc/hostname", newHostname);
            setHostname(newHostname);
          }
          return hostname;

        case "uname":
          if (args.includes("-a")) {
            return "Linux vibecode 6.8.0-vibecode #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux";
          }
          return "Linux";

        case "date":
          return new Date().toString();

        case "uptime":
          return " 12:00:00 up 0:00, 1 user, load average: 0.0, 0.0, 0.0";

        case "df":
          return `Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2   20G  1.2G   18G   6% /
tmpfs            16G     0   16G   0% /dev/shm`;

        case "free":
          return `              total        used        free      shared  buff/cache   available
Mem:        33554432     2048000    31333632     163840     131072    31000000
Swap:             0           0           0`;

        case "ps":
          return `  PID TTY          TIME CMD
    1 ?        00:00:00 systemd
  512 ?        00:00:00 bash
  513 pts/0    00:00:00 ps`;

        case "kill":
          return "kill: process not found";

        case "neofetch":
          return NEOFETCH_ART;

        case "ifconfig":
          return `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255
        ether 00:11:22:33:44:55  txqueuelen 1000  (Ethernet)
        RX packets 12345  bytes 1234567 (1.2 MB)
        TX packets 6789  bytes 987654 (987.6 KB)`;

        case "ping":
          if (args.length === 0) return "ping: usage: ping <host>";
          return `PING ${args[0]} (${args[0]}.1) 56(84) bytes of data.
64 bytes from ${args[0]}: icmp_seq=1 ttl=64 time=0.5 ms
64 bytes from ${args[0]}: icmp_seq=2 ttl=64 time=0.4 ms
64 bytes from ${args[0]}: icmp_seq=3 ttl=64 time=0.4 ms

--- ${args[0]} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2000ms`;

        case "curl":
          if (args.length === 0) return "curl: try 'curl --help' for more information";
          return `curl: could not resolve host '${args[0]}'`;

        case "wget":
          if (args.length === 0) return "wget: missing URL";
          return `wget: missing URL
Usage: wget [OPTION]... [URL]...`;

        case "man":
          if (args.length === 0) return "What manual page do you want?";
          return `Manual page ${args[0]} does not exist.`;

        case "help":
          return `Available commands:
  File Operations: ls, cd, pwd, mkdir, touch, rm, cp, mv, cat
  System: whoami, hostname, uname, date, uptime, df, free, ps, kill, neofetch
  Network: ping, ifconfig, curl, wget
  Utility: clear, history, man, help, exit
  VibeCode: vibe`;

        case "exit":
          onClose?.();
          return "";

        case "vibe":
          return "Opening Vibe Coder... (app: vibecoder)";

        case "reboot":
          window.location.reload();
          return "";

        case "shutdown":
        case "poweroff":
          return "Shutting down... (simulation: refresh page to restart)";

        case "history":
          return commandHistory.join("\n");

        case "alias":
          if (args.length === 0) {
            return `alias ll='ls -la'
alias la='ls -a'
alias l='ls -CF'
alias cls='clear'`;
          }
          return "alias: alias not supported";

        case "export":
          if (args.length === 0) {
            return `HOME=/home/user
USER=user
HOSTNAME=vibecode
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
TERM=xterm-256color
LANG=en_US.UTF-8`;
          }
          return "export: not supported";

        case "env":
          return `HOME=/home/user
USER=user
HOSTNAME=vibecode
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
TERM=xterm-256color
LANG=en_US.UTF-8
PWD=${currentDir}`;

        case "which":
          if (args.length === 0) return "which: missing argument";
          return `/usr/bin/${args[0]}`;

        case "tree":
          return "tree: command not found - install tree package";

        case "head":
          if (args.length === 0) return "head: missing file operand";
          const headPath = getPath(args[args.length - 1]);
          const headContent = readFile(headPath);
          if (headContent === null) return `head: ${args[1]}: No such file or directory`;
          const headLines = headContent.split("\n").slice(0, 10);
          return headLines.join("\n");

        case "tail":
          if (args.length === 0) return "tail: missing file operand";
          const tailPath = getPath(args[args.length - 1]);
          const tailContent = readFile(tailPath);
          if (tailContent === null) return `tail: ${args[1]}: No such file or directory`;
          const tailLines = tailContent.split("\n").slice(-10);
          return tailLines.join("\n");

        case "wc":
          if (args.length === 0) return "wc: missing file operand";
          const wcPath = getPath(args[args.length - 1]);
          const wcContent = readFile(wcPath);
          if (wcContent === null) return `wc: ${args[1]}: No such file or directory`;
          const lines = wcContent.split("\n").length;
          const words = wcContent.split(/\s+/).length;
          const chars = wcContent.length;
          if (args.includes("-l")) return lines.toString();
          if (args.includes("-w")) return words.toString();
          if (args.includes("-c")) return chars.toString();
          return `${lines} ${words} ${chars}`;

        case "grep":
          if (args.length < 2) return "grep: missing pattern";
          const pattern = args[0];
          const grepFile = getPath(args[1]);
          const grepContent = readFile(grepFile);
          if (grepContent === null) return `grep: ${args[1]}: No such file or directory`;
          const matches = grepContent
            .split("\n")
            .filter((line) => line.toLowerCase().includes(pattern.toLowerCase()));
          return matches.join("\n");

        case "chmod":
          return "chmod: permission denied (simulation)";

        case "find":
          return "find: command not supported";

        case "sudo":
          if (args.length === 0) return "sudo: no command specified";
          return `user is not in the sudoers file. Incident will be reported.`;

        case "apt":
          if (args.includes("update")) {
            return "Hit:1 https://packages.vibecode.io stable InRelease [40.0 kB]\nReading package lists... Done";
          }
          if (args.includes("install") && args[1]) {
            return `Installing ${args[1]}... Done`;
          }
          return "apt: usage: apt [install|update|remove] <package>";

        case "bash":
          return "bash: already running";

        case "sh":
          return "sh: linked to bash";

        default:
          return `bash: ${command}: command not found`;
      }
    },
    [
      currentDir,
      previousDir,
      hostname,
      username,
      commandHistory,
      readFile,
      writeFile,
      createFolder,
      deleteNode,
      listDir,
      getNode,
      renameNode,
      moveNode,
      onClose,
    ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const output = executeCommand(input);
    setCommandHistory((prev) => [...prev, input]);
    setHistoryIndex(-1);
    if (output) {
      setHistory((prev) => [...prev, { command: input, output }]);
    }
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || "");
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const node = getNode(currentDir);
      if (node?.children) {
        const parts = input.split(" ");
        const lastPart = parts[parts.length - 1];
        const matches = node.children
          .filter((c) => c.name.startsWith(lastPart))
          .map((c) => c.name);
        if (matches.length === 1) {
          parts[parts.length - 1] = matches[0];
          setInput(parts.join(" "));
        }
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setHistory([]);
    }
  };

  const getPromptPath = (): string => {
    if (currentDir === "/home/user") return "~";
    if (currentDir.startsWith("/home/user")) return currentDir.replace("/home/user", "~");
    return currentDir;
  };

  return (
    <div
      className="h-full flex flex-col font-mono text-sm"
      style={{ background: "#1e1e2e", color: "#cdd6f4" }}
      onClick={focusInput}
    >
      <div ref={outputRef} className="flex-1 overflow-auto p-2">
        <div className="mb-2 whitespace-pre-wrap" style={{ color: "#a6e3a1" }}>
          Welcome to VibeCode Terminal
          {theme === "dark" ? " (type 'help' for available commands)" : ""}
        </div>
        {history.map((h, i) => (
          <div key={i} className="mb-2">
            <div className="flex">
              <span style={{ color: "#a6e3a1" }}>{username}@{hostname}</span>
              <span style={{ color: "#89b4fa" }}>:{getPromptPath()}$ </span>
              <span className="ml-1">{h.command}</span>
            </div>
            {h.output && (
              <pre className="whitespace-pre-wrap mt-1" style={{ color: "#cdd6f4" }}>
                {h.output}
              </pre>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="p-2 flex items-center border-t border-[#313244]">
        <span style={{ color: "#a6e3a1" }}>{username}@{hostname}</span>
        <span style={{ color: "#89b4fa" }}>:{getPromptPath()}$ </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 ml-1 bg-transparent outline-none"
          style={{ color: "#cdd6f4" }}
          autoFocus
        />
      </form>
    </div>
  );
}