"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

export interface FileNode {
  name: string;
  type: "file" | "directory";
  content?: string;
  size?: number;
  createdAt: number;
  modifiedAt: number;
  children?: FileNode[];
}

interface FileSystemType {
  root: FileNode;
  readFile: (path: string) => string | null;
  writeFile: (path: string, content: string) => boolean;
  createFolder: (path: string) => boolean;
  deleteNode: (path: string, recursive?: boolean) => boolean;
  renameNode: (path: string, newName: string) => boolean;
  listDir: (path: string) => FileNode[];
  getNode: (path: string) => FileNode | null;
  moveNode: (from: string, to: string) => boolean;
}

const defaultFileSystem: FileNode = {
  name: "/",
  type: "directory",
  createdAt: Date.now(),
  modifiedAt: Date.now(),
  children: [
    {
      name: "home",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [
        {
          name: "user",
          type: "directory",
          createdAt: Date.now(),
          modifiedAt: Date.now(),
          children: [
            {
              name: "Desktop",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [
                {
                  name: "welcome.txt",
                  type: "file",
                  content: "Welcome to VibeCode OS!\n\nExplore the virtual desktop environment and all its features.",
                  size: 72,
                  createdAt: Date.now(),
                  modifiedAt: Date.now(),
                },
              ],
            },
            {
              name: "Documents",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [
                {
                  name: "readme.txt",
                  type: "file",
                  content: "VibeCode OS Documentation\n\nThis is your personal virtual operating system.",
                  size: 51,
                  createdAt: Date.now(),
                  modifiedAt: Date.now(),
                },
                {
                  name: "notes.txt",
                  type: "file",
                  content: "",
                  size: 0,
                  createdAt: Date.now(),
                  modifiedAt: Date.now(),
                },
              ],
            },
            {
              name: "Downloads",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [],
            },
            {
              name: "Pictures",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [],
            },
            {
              name: "Music",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [],
            },
            {
              name: "Videos",
              type: "directory",
              createdAt: Date.now(),
              modifiedAt: Date.now(),
              children: [],
            },
            {
              name: ".bashrc",
              type: "file",
              content: '# VibeCode OS bashrc\nexport PS1="\\u@\\h:\\w\\$ "\nexport EDITOR=nano\nalias ll="ls -la"\nalias la="ls -a"\nalias l="ls -CF"\n',
              size: 97,
              createdAt: Date.now(),
              modifiedAt: Date.now(),
            },
          ],
        },
      ],
    },
    {
      name: "etc",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [
        {
          name: "hostname",
          type: "file",
          content: "vibecode",
          size: 8,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
        {
          name: "os-release",
          type: "file",
          content: 'NAME="VibeCode OS"\nVERSION="1.0.0"\nID=vibecode\nPRETTY_NAME="VibeCode OS 1.0.0"',
          size: 60,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
        {
          name: "passwd",
          type: "file",
          content: "root:x:0:0:root:/root:/bin/bash\nuser:x:1000:1000:User:/home/user:/bin/bash",
          size: 60,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
      ],
    },
    {
      name: "var",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [
        {
          name: "log",
          type: "directory",
          createdAt: Date.now(),
          modifiedAt: Date.now(),
          children: [
            {
              name: "syslog",
              type: "file",
              content: "",
              size: 0,
              createdAt: Date.now(),
              modifiedAt: Date.now(),
            },
          ],
        },
        {
          name: "tmp",
          type: "directory",
          createdAt: Date.now(),
          modifiedAt: Date.now(),
          children: [],
        },
      ],
    },
    {
      name: "tmp",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "proc",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [
        {
          name: "version",
          type: "file",
          content: "Linux version 6.8.0-vibecode (gcc 13.2.0) #1 SMP PREEMPT_DYNAMIC",
          size: 60,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
        {
          name: "uptime",
          type: "file",
          content: "0.00 0.00",
          size: 10,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
        {
          name: "cpuinfo",
          type: "file",
          content: "processor\t: 0\nvendor_id\t: VibeCode\nmodel name\t: VibeCode Core i9-14900K @ 5.8GHz\ncpu MHz\t: 5800.000\n",
          size: 110,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
        {
          name: "meminfo",
          type: "file",
          content: "MemTotal: 33554432 kB\nMemFree: 16777216 kB\nMemAvailable: 16777216 kB\n",
          size: 80,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        },
      ],
    },
    {
      name: "bin",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "sbin",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "usr",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "dev",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "boot",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
    {
      name: "root",
      type: "directory",
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      children: [],
    },
  ],
};

const FileSystemContext = createContext<FileSystemType | null>(null);

function getPathParts(path: string): string[] {
  return path.split("/").filter(Boolean);
}

function findNode(root: FileNode, parts: string[]): FileNode | null {
  if (parts.length === 0) return root;
  let current: FileNode | null = null;
  for (const child of root.children || []) {
    if (child.name === parts[0]) {
      current = child;
      break;
    }
  }
  if (!current) return null;
  return findNode(current, parts.slice(1));
}

function findParentNode(root: FileNode, parts: string[]): FileNode | null {
  if (parts.length === 0) return root;
  let current = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const child = current.children?.find((c) => c.name === parts[i]);
    if (!child || child.type !== "directory") return null;
    current = child;
  }
  return current;
}

export function FileSystemProvider({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<FileNode>(defaultFileSystem);

  useEffect(() => {
    const stored = localStorage.getItem("vibecode-linux-fs");
    if (stored) {
      try {
        setRoot(JSON.parse(stored));
      } catch {
        setRoot(defaultFileSystem);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("vibecode-linux-fs", JSON.stringify(root));
  }, [root]);

  const readFile = useCallback(
    (path: string): string | null => {
      const parts = getPathParts(path);
      const node = findNode(root, parts);
      return node?.type === "file" ? node.content || null : null;
    },
    [root]
  );

  const writeFile = useCallback(
    (path: string, content: string): boolean => {
      const parts = getPathParts(path);
      const parent = findParentNode(root, parts);
      if (!parent || !parent.children) return false;
      const fileName = parts[parts.length - 1];
      const existing = parent.children.find((c) => c.name === fileName);
      if (existing && existing.type === "directory") return false;
      const newNode: FileNode = {
        name: fileName,
        type: "file",
        content,
        size: content.length,
        createdAt: existing?.createdAt || Date.now(),
        modifiedAt: Date.now(),
      };
      parent.children = existing
        ? parent.children.map((c) => (c.name === fileName ? newNode : c))
        : [...(parent.children || []), newNode];
      setRoot({ ...root });
      return true;
    },
    [root]
  );

  const createFolder = useCallback(
    (path: string): boolean => {
      const parts = getPathParts(path);
      const parent = findParentNode(root, parts);
      if (!parent || !parent.children) return false;
      const folderName = parts[parts.length - 1];
      if (parent.children.find((c) => c.name === folderName)) return false;
      const newNode: FileNode = {
        name: folderName,
        type: "directory",
        createdAt: Date.now(),
        modifiedAt: Date.now(),
        children: [],
      };
      parent.children = [...(parent.children || []), newNode];
      setRoot({ ...root });
      return true;
    },
    [root]
  );

  const deleteNode = useCallback(
    (path: string, recursive = false): boolean => {
      const parts = getPathParts(path);
      const parent = findParentNode(root, parts);
      if (!parent || !parent.children) return false;
      const nodeName = parts[parts.length - 1];
      parent.children = parent.children.filter((c) => c.name !== nodeName);
      setRoot({ ...root });
      return true;
    },
    [root]
  );

  const renameNode = useCallback(
    (path: string, newName: string): boolean => {
      const parts = getPathParts(path);
      const parent = findParentNode(root, parts);
      if (!parent || !parent.children) return false;
      const nodeName = parts[parts.length - 1];
      const node = parent.children.find((c) => c.name === nodeName);
      if (!node) return false;
      if (parent.children.find((c) => c.name === newName)) return false;
      node.name = newName;
      node.modifiedAt = Date.now();
      setRoot({ ...root });
      return true;
    },
    [root]
  );

  const listDir = useCallback(
    (path: string): FileNode[] => {
      if (path === "/" || path === "") {
        return root.children || [];
      }
      const parts = getPathParts(path);
      const node = findNode(root, parts);
      return node?.type === "directory" ? node.children || [] : [];
    },
    [root]
  );

  const getNode = useCallback(
    (path: string): FileNode | null => {
      if (path === "/" || path === "") return root;
      const parts = getPathParts(path);
      return findNode(root, parts);
    },
    [root]
  );

  const moveNode = useCallback(
    (from: string, to: string): boolean => {
      const fromParts = getPathParts(from);
      const toParts = getPathParts(to);
      const parent = findParentNode(root, fromParts);
      if (!parent || !parent.children) return false;
      const nodeName = fromParts[fromParts.length - 1];
      const node = parent.children.find((c) => c.name === nodeName);
      if (!node) return false;
      parent.children = parent.children.filter((c) => c.name !== nodeName);
      const toParent = findParentNode(root, toParts);
      if (!toParent || !toParent.children) return false;
      node.name = toParts[toParts.length - 1];
      node.modifiedAt = Date.now();
      toParent.children = [...(toParent.children || []), node];
      setRoot({ ...root });
      return true;
    },
    [root]
  );

  return (
    <FileSystemContext.Provider
      value={{
        root,
        readFile,
        writeFile,
        createFolder,
        deleteNode,
        renameNode,
        listDir,
        getNode,
        moveNode,
      }}
    >
      {children}
    </FileSystemContext.Provider>
  );
}

export function useFileSystem() {
  const context = useContext(FileSystemContext);
  if (!context) throw new Error("useFileSystem must be used within FileSystemProvider");
  return context;
}