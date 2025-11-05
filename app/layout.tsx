import "./globals.css";
import type { Metadata } from "next";
import { clsx } from "clsx";
import ThemeProvider from "@components/ThemeProvider";
import Header from "@components/Header";

export const metadata: Metadata = {
  title: "Binance Live Order Book",
  description: "Real-time order book visualizer (Next.js + TypeScript + Tailwind)"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={clsx("min-h-screen transition-colors duration-300 bg-[#0D0D0D] text-gray-100")}>
        <ThemeProvider>
          <Header />  {/* ✅ Only here globally */}
          <main className="mx-auto max-w-7xl space-y-6 px-4 pb-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
