"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface AssistantProps {
  windowId?: string;
  onClose?: () => void;
}

export function Assistant({ windowId, onClose }: AssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your AI Assistant. I can help you with questions about VibeCode OS, generate apps, explain features, and more. How can I help you today?",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      let response = "";
      const lowerInput = input.toLowerCase();

      if (lowerInput.includes("help")) {
        response = "I can help you with:\n- Questions about VibeCode OS features\n- Generating new apps via VibeCoder\n- Explaining how to use apps and the terminal\n- Troubleshooting issues\n\nWhat would you like to know?";
      } else if (lowerInput.includes("app") && lowerInput.includes("create")) {
        response = "To create a new app, open the Vibe Coder app from the Start Menu and describe your app in plain English. You can use templates like Todo, Counter, Notes, Timer, and more!";
      } else if (lowerInput.includes("terminal") || lowerInput.includes("command")) {
        response = "The VibeCode Terminal supports 40+ commands including:\n- File ops: ls, cd, pwd, mkdir, touch, rm, cp, mv, cat\n- System: whoami, hostname, date, uptime, neofetch\n- Network: ping, ifconfig\n\nType 'help' in terminal for more!";
      } else if (lowerInput.includes("theme") || lowerInput.includes("wallpaper")) {
        response = "To change the theme or wallpaper, open Settings → Appearance. You can choose between light/dark themes and 10 different gradient wallpapers.";
      } else if (lowerInput.includes("boot")) {
        response = "The boot sequence shows:\n1. BIOS POST - Hardware detection\n2. GRUB Bootloader - OS selection\n3. Linux Kernel boot messages\n4. Login screen\n\nDefault login: user / vibecode";
      } else if (lowerInput.includes("vibe")) {
        response = "VibeCoder lets you create apps by describing them in plain English! Just open Vibe Coder from the Start Menu and type what you want, like 'Make a todo list app'.";
      } else {
        response = "I'm here to help! You can ask me about:\n- Creating apps with VibeCoder\n- Terminal commands\n- Customizing themes & wallpapers\n- The boot sequence\n- Any VibeCode OS feature\n\nWhat would you like to learn about?";
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: response,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--surface)" }}>
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                msg.role === "user"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface-hover)]"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
              <div
                className={`text-xs mt-1 ${
                  msg.role === "user" ? "text-white/70" : "text-[var(--text-secondary)]"
                }`}
              >
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[var(--surface-hover)] p-3 rounded-lg">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--text-secondary)] animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-[var(--text-secondary)] animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-[var(--text-secondary)] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 p-2 rounded resize-none outline-none"
            style={{ background: "var(--surface-hover)" }}
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-4 py-2 rounded font-medium disabled:opacity-50"
            style={{ background: "var(--accent)", color: "white" }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}