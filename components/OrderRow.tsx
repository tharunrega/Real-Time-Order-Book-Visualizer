"use client";

import { Side } from "@store/useOrderBookStore";
import { fmtPrice, fmtQty } from "@lib/format";
import { motion } from "framer-motion";

interface OrderRowProps {
  row: {
    price: number;
    qty: number;
    total: number;
  };
  side: Side;
  maxTotal: number;
  isPlaceholder?: boolean;
}

export default function OrderRow({
  row,
  side,
  maxTotal,
  isPlaceholder = false,
}: OrderRowProps) {
  const { price, qty, total } = row;
  const bgColor =
    side === "bids"
      ? "bg-green-500/10 hover:bg-green-500/20"
      : "bg-red-500/10 hover:bg-red-500/20";

  const barWidth = maxTotal ? (total / maxTotal) * 100 : 0;

  return (
    <motion.div
      layout="position"
      className="relative grid grid-cols-3 gap-2 text-sm py-0.5 font-mono"
    >
      {/* Background Depth Bar */}
      <div
        className={`absolute inset-y-0 ${
          side === "bids" ? "right-0" : "left-0"
        } ${bgColor}`}
        style={{
          width: `${barWidth}%`,
          transition: "width 0.2s ease-out",
          opacity: isPlaceholder ? 0 : 0.3,
        }}
      />

      {/* Price */}
      <div
        className={`z-10 ${
          side === "bids" ? "text-green-400" : "text-red-400"
        }`}
      >
        {isPlaceholder ? "--" : fmtPrice(price)}
      </div>

      {/* Quantity */}
      <div className="z-10 text-right">
        {isPlaceholder ? "--" : fmtQty(qty)}
      </div>

      {/* Total */}
      <div className="z-10 text-right">
        {isPlaceholder ? "--" : fmtQty(total)}
      </div>
    </motion.div>
  );
}
