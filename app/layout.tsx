import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { GlobalSearch } from "@/components/GlobalSearch";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "ScoutStack - VC Discovery",
  description: "A thesis-first VC discovery tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground flex h-screen overflow-hidden selection:bg-primary/30 font-[family-name:var(--font-geist-sans)]`}
      >
        <div className="fixed inset-0 z-[-1] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] mix-blend-screen pointer-events-none"></div>
        <Sidebar />
        <div className="flex flex-1 flex-col">
          {/* Top navigation with global search could go here */}
          <header className="flex h-16 items-center border-b border-border/40 px-6 bg-background/40 backdrop-blur-xl">
            <GlobalSearch />
            <div className="ml-auto flex items-center gap-4">
              <div className="h-8 w-8 rounded-full bg-accent animate-pulse" />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto bg-transparent p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.02)]">
            <div className="mx-auto max-w-6xl w-full">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
