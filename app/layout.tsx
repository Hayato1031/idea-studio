import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Idea Studio — 音声でラフに、AIで磨く",
  description:
    "Whisperで音声から素早く文字起こし、GPTで深掘り・方向性を整理できるアイデア整理ツール。",
  metadataBase: new URL("https://example.com"),
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-dvh bg-[radial-gradient(circle_at_20%_20%,#f0f5ff_0%,transparent_40%),radial-gradient(circle_at_80%_0%,#fef6ff_0%,transparent_35%),linear-gradient(to_bottom,#f8fafc,#ffffff)]">
          {children}
        </div>
      </body>
    </html>
  );
}
