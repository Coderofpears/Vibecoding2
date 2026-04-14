"use client";

import { useState, useEffect } from "react";
import { useBootSequence } from "../core/BootSequence";

interface BootScreenProps {
  onComplete: () => void;
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const { phase, displayedLines, skipToLogin } = useBootSequence(onComplete);

  if (phase === "DESKTOP" || phase === "LOGIN") {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black font-mono text-sm">
      {(phase === "BIOS" || phase === "GRUB" || phase === "KERNEL") && (
        <div className="p-4">
          {displayedLines.map((line, index) => (
            <div key={index} style={{ color: "#ffffff" }}>
              {line || "\u00A0"}
            </div>
          ))}
        </div>
      )}
      <button
        className="absolute bottom-4 right-4 text-gray-500 hover:text-white text-xs"
        onClick={skipToLogin}
      >
        [Skip to login]
      </button>
    </div>
  );
}

export function LoginScreen({
  onLogin,
  wallpaper,
}: {
  onLogin: () => void;
  wallpaper: string;
}) {
  const [username, setUsername] = useState("user");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [time, setTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "user" && password === "vibecode") {
      setIsLoading(true);
      setTimeout(() => {
        localStorage.setItem("vibecode-logged-in", "true");
        onLogin();
      }, 500);
    } else {
      setError("Invalid username or password");
    }
  };

  const formattedTime = time.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const formattedDate = time.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ background: `${wallpaper}, blur(30px)` }}
    >
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute top-8 text-center">
        <div className="text-4xl font-light text-white">{formattedTime}</div>
        <div className="text-lg text-white/80 mt-2">{formattedDate}</div>
      </div>
      <div
        className="relative w-[320px] p-8 rounded-xl shadow-2xl"
        style={{
          background: "rgba(30, 30, 30, 0.9)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="flex flex-col items-center mb-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-4"
            style={{ background: "var(--accent)", color: "white" }}
          >
            U
          </div>
          <div className="text-xl text-white">user</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-lg outline-none bg-white/10 text-white placeholder-white/50"
                placeholder="Username"
              />
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg outline-none bg-white/10 text-white placeholder-white/50 pr-12"
                placeholder="Password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            {error && <div className="text-red-400 text-sm">{error}</div>}
            <button
              type="submit"
              className="w-full py-3 rounded-lg font-medium"
              style={{ background: "var(--accent)", color: "white" }}
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </form>
      </div>

      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          title="Restart"
          onClick={() => window.location.reload()}
        >
          <span className="text-white/70">🔄</span>
        </button>
        <button
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          title="Power off"
          onClick={() => {}}
        >
          <span className="text-white/70">⏻</span>
        </button>
      </div>
    </div>
  );
}