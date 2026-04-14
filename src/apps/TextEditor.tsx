"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "../core/ThemeContext";
import { useFileSystem } from "../core/FileSystem";

interface TextEditorProps {
  windowId?: string;
  onClose?: () => void;
}

interface OpenFile {
  name: string;
  path: string;
  content: string;
  modified: boolean;
}

const TEMPLATE = `Welcome to VibeCode Text Editor

Features:
- Multiple tabs
- Line numbers
- Word wrap

Save: Ctrl+S
New: Ctrl+N
Open: Ctrl+O`;

export function TextEditor({ windowId, onClose }: TextEditorProps) {
  const { theme } = useTheme();
  const { readFile, writeFile, listDir } = useFileSystem();
  const [files, setFiles] = useState<OpenFile[]>([
    { name: "untitled.txt", path: "", content: TEMPLATE, modified: false },
  ]);
  const [activeFile, setActiveFile] = useState(0);
  const [wordWrap, setWordWrap] = useState(true);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentFile = files[activeFile];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        saveFile();
      } else if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        newFile();
      } else if (e.ctrlKey && e.key === "o") {
        e.preventDefault();
        openFile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentFile]);

  const updateContent = (content: string) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === activeFile ? { ...f, content, modified: true } : f))
    );
  };

  const saveFile = () => {
    if (!currentFile.path) {
      const path = "/home/user/Documents/" + currentFile.name;
      writeFile(path, currentFile.content);
      setFiles((prev) =>
        prev.map((f, i) => (i === activeFile ? { ...f, path, modified: false } : f))
      );
    } else {
      writeFile(currentFile.path, currentFile.content);
      setFiles((prev) =>
        prev.map((f, i) => (i === activeFile ? { ...f, modified: false } : f))
      );
    }
  };

  const newFile = () => {
    setFiles((prev) => [
      ...prev,
      { name: "untitled.txt", path: "", content: "", modified: false },
    ]);
    setActiveFile(files.length);
  };

  const openFile = () => {
    const items = listDir("/home/user/Documents");
    if (items.length > 0) {
      const content = readFile("/home/user/Documents/" + items[0].name);
      if (content !== null) {
        setFiles((prev) => [
          ...prev,
          { name: items[0].name, path: "/home/user/Documents/" + items[0].name, content, modified: false },
        ]);
        setActiveFile(files.length);
      }
    }
  };

  const closeFile = (index: number) => {
    if (files.length === 1) {
      newFile();
      setActiveFile(0);
    } else {
      setFiles((prev) => prev.filter((_, i) => i !== index));
      if (activeFile >= index && activeFile > 0) {
        setActiveFile(activeFile - 1);
      }
    }
  };

  const getLineNumbers = () => {
    const lines = currentFile.content.split("\n").length;
    return Array.from({ length: lines }, (_, i) => i + 1);
  };

  const getCursorPosition = () => {
    const textarea = textareaRef.current;
    if (!textarea) return { line: 1, col: 1 };
    const pos = textarea.selectionStart;
    const text = textarea.value.slice(0, pos);
    const lines = text.split("\n");
    return { line: lines.length, col: lines[lines.length - 1].length + 1 };
  };

  const cursorPos = getCursorPosition();

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--surface)" }}>
      <div className="flex items-center gap-1 p-1 border-b overflow-x-auto" style={{ borderColor: "var(--border)" }}>
        <button className="px-2 text-sm hover:bg-[var(--surface-hover)]">File</button>
        <button className="px-2 text-sm hover:bg-[var(--surface-hover)]">Edit</button>
        <button className="px-2 text-sm hover:bg-[var(--surface-hover)]">View</button>
        <div className="flex-1" />
        <button
          className={`px-2 text-sm ${wordWrap ? "bg-[var(--accent-light)]" : ""}`}
          onClick={() => setWordWrap(!wordWrap)}
        >
          Wrap
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 border-b" style={{ borderColor: "var(--border)" }}>
        {files.map((file, index) => (
          <div
            key={index}
            className={`flex items-center gap-1 px-2 py-1 text-sm rounded cursor-pointer ${
              activeFile === index ? "bg-[var(--surface-hover)]" : ""
            }`}
            onClick={() => setActiveFile(index)}
          >
            <span>
              {file.name}
              {file.modified && <span className="text-[var(--accent)]">•</span>}
            </span>
            <button
              className="ml-1 hover:bg-[var(--border)] rounded px-1"
              onClick={(e) => {
                e.stopPropagation();
                closeFile(index);
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button className="px-2 text-sm" onClick={newFile}>
          +
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {showLineNumbers && (
          <div
            className="p-2 text-right select-none font-mono text-sm"
            style={{ color: "var(--text-secondary)", borderRight: "1px solid var(--border)" }}
          >
            {getLineNumbers().map((num) => (
              <div key={num}>{num}</div>
            ))}
          </div>
        )}
        <textarea
          ref={textareaRef}
          value={currentFile.content}
          onChange={(e) => updateContent(e.target.value)}
          className="flex-1 p-2 font-mono text-sm resize-none outline-none"
          style={{
            background: "var(--surface)",
            color: "var(--text)",
            whiteSpace: wordWrap ? "pre-wrap" : "pre",
          }}
          spellCheck={false}
        />
      </div>

      <div className="flex items-center justify-between p-1 text-xs border-t" style={{ borderColor: "var(--border)" }}>
        <span>
          Ln {cursorPos.line}, Col {cursorPos.col}
        </span>
        <span>{currentFile.name}</span>
      </div>
    </div>
  );
}