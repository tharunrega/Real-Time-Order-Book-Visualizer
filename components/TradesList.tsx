"use client";
import { useEffect, useRef } from "react";
import { useOrderBookStore } from "@store/useOrderBookStore";
import TradeRow from "./TradeRow";

export default function TradesList() {
  const trades = useOrderBookStore((s) => s.trades);
  const prevFirstId = useRef<string | null>(null); // ✅ fixed type

  useEffect(() => {
    if (trades.length && trades[0].id !== prevFirstId.current) {
      prevFirstId.current = trades[0].id;
    }
  }, [trades]);

  if (!trades.length)
    return <div className="text-gray-400 text-sm">No recent trades</div>;

  return (
    <div className="space-y-1">
      {trades.map((trade) => (
        <TradeRow key={trade.id} trade={trade} />
      ))}
    </div>
  );
}
