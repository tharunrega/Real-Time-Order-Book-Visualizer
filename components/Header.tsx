"use client";

import { useOrderBookStore } from "@store/useOrderBookStore";
import { useTheme } from "./ThemeProvider";
import { clsx } from "clsx";

const PAIRS = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT"];

export default function Header() {
  const { symbol, setSymbol, connection } = useOrderBookStore((s) => ({
    symbol: s.symbol,
    setSymbol: s.setSymbol,
    connection: s.connection,
  }));

  const { theme, setTheme } = useTheme();

  const connectionStatus =
    connection === "connected"
      ? "connected"
      : connection === "reconnecting"
      ? "reconnecting"
      : "disconnected";

  return (
    <header
      className={clsx(
        "sticky top-0 z-50 flex items-center justify-between px-6 py-3 border-b shadow-sm transition-colors duration-500",
        theme === "dark"
          ? "bg-neutral-900/90 border-neutral-800 text-neutral-100"
          : "bg-white/90 border-neutral-200 text-neutral-800"
      )}
    >
      {/* LEFT SIDE: Symbol + Status */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold">Binance Live Order Book</h1>

        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className={clsx(
            "px-2 py-1 rounded text-sm border focus:outline-none",
            theme === "dark"
              ? "bg-neutral-800 border-neutral-700 text-neutral-200"
              : "bg-white border-neutral-300 text-neutral-800"
          )}
        >
          {PAIRS.map((p) => (
            <option key={p} value={p}>
              {p.replace("USDT", "/USDT")}
            </option>
          ))}
        </select>

        <div
          className={clsx(
            "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border transition-all",
            connectionStatus === "connected" &&
              "text-green-500 border-green-500/40 bg-green-500/10",
            connectionStatus === "reconnecting" &&
              "text-yellow-500 border-yellow-500/40 bg-yellow-500/10 animate-pulse",
            connectionStatus === "disconnected" &&
              "text-red-500 border-red-500/40 bg-red-500/10"
          )}
        >
          <span
            className={clsx(
              "w-2.5 h-2.5 rounded-full",
              connectionStatus === "connected" && "bg-green-500",
              connectionStatus === "reconnecting" && "bg-yellow-400",
              connectionStatus === "disconnected" && "bg-red-500"
            )}
          />
          <span>
            Status:{" "}
            {connectionStatus[0].toUpperCase() + connectionStatus.slice(1)}
          </span>
        </div>
      </div>

      {/* RIGHT SIDE: Theme Toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className={clsx(
          "flex items-center gap-2 px-10 py-1 rounded-md border text-sm transition-all",
          theme === "dark"
            ? "border-neutral-700 hover:bg-neutral-800 text-neutral-200"
            : "border-neutral-300 hover:bg-neutral-200 text-neutral-800"
        )}
      >
        {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
    </header>
  );
}
