// components/OrderBook.tsx
"use client";

import { Side } from "@store/useOrderBookStore";
import OrderSide from "./OrderSide";

export default function OrderBook({ side }: { side: Side }) {
  const title = side === "bids" ? "ORDER BOOK (Bids)" : "ORDER BOOK (Asks)";

  return (
    <div className="card h-[440px] flex flex-col">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>

      {/* Header Row */}
      <div className="grid grid-cols-3 gap-2 text-sm font-medium border-b border-neutral-700 pb-1 mb-2">
        <div>PRICE (USDT)</div>
        <div className="text-right">AMOUNT (BTC)</div>
        <div className="text-right">TOTAL</div>
      </div>

      {/* Order List */}
      <div className="flex-1 overflow-hidden">
        <OrderSide side={side} />
      </div>
    </div>
  );
}
