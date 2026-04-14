import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VibeCode OS",
  description: "Browser-based operating system with real Linux kernel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" data-theme="dark" data-accent="blue">
      <body className="h-full">{children}</body>
    </html>
  );
}