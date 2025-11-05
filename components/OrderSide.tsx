"use client";

import React from "react";
import OrderRow from "./OrderRow";
import { useOrderBookCalcs } from "@hooks/useOrderBookCalcs";
import { Side } from "@store/useOrderBookStore";

export default function OrderSide({ side }: { side: Side }) {
  const { bidsWithTotals, asksWithTotals, maxBidTotal, maxAskTotal } =
    useOrderBookCalcs();

  const rows = side === "bids" ? bidsWithTotals : asksWithTotals;
  const maxTotal = side === "bids" ? maxBidTotal : maxAskTotal;

  // limit visible depth for smoother rendering
  const stableRows = React.useMemo(() => rows.slice(0, 15), [rows, side]);

  // when data empty, keep visual placeholders to prevent shrink
  const visibleRows =
    stableRows.length > 0
      ? stableRows
      : Array.from({ length: 15 }).map(() => ({
          price: 0,
          qty: 0,
          total: 0,
        }));

  return (
    <div className="relative h-full overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700/30">
      {visibleRows.map((row, i) => (
        <OrderRow
          key={row.price || `placeholder-${i}`}
          row={row}
          side={side}
          maxTotal={maxTotal || 1}
          isPlaceholder={!row.price}
        />
      ))}
    </div>
  );
}
