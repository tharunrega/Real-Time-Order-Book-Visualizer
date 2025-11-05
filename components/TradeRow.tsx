"use client";

import React, { useEffect, useState } from "react";
import { fmtPrice } from "@lib/format";
import type { Trade } from "@store/useOrderBookStore";

export default function TradeRow({
  trade,
  recent = false,
}: {
  trade: Trade;
  recent?: boolean;
}) {
  const [flash, setFlash] = useState<boolean>(false);

  useEffect(() => {
    if (recent) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 700);
      return () => clearTimeout(t);
    }
  }, [recent, trade.id]);

  const isBuy = !trade.isBuyerMaker; // Binance: isBuyerMaker true => SELL
  const priceColor = isBuy ? "text-green-400" : "text-red-400";
  const bgClass = flash
    ? isBuy
      ? "bg-green-700/10"
      : "bg-red-700/10"
    : "bg-transparent";

  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded ${bgClass} transition-colors duration-300`}
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <span className={`font-mono ${priceColor}`}>{fmtPrice(trade.price)}</span>
        <span className="text-sm text-gray-300">{trade.qty}</span>
      </div>
      <div className="text-xs text-neutral-500">
        {new Date(trade.time).toLocaleTimeString()}
      </div>
    </div>
  );
}
