"use client";

import OrderBook from "@components/OrderBook";
import TradesList from "@components/TradesList";
import SpreadDisplay from "@components/SpreadDisplay";
import { useBinanceSocket } from "@hooks/useBinanceSocket";
import { useOrderBookStore } from "@store/useOrderBookStore";

export default function Page() {
  // ✅ Get symbol from Zustand store
  const symbol = useOrderBookStore((s) => s.symbol);

  // ✅ Pass it into the WebSocket hook
  useBinanceSocket(symbol);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 pb-8">
      {/* Removed the duplicate <Header /> here */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OrderBook side="bids" />
        <OrderBook side="asks" />
      </div>

      <SpreadDisplay />

      <div className="card mt-4">
        <h2 className="mb-3 text-lg font-semibold">RECENT TRADES</h2>
        <TradesList />
      </div>
    </main>
  );
}
