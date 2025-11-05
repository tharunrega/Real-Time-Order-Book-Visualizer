"use client";

import { useSpread } from "@hooks/useOrderBookCalcs";
import { fmtPrice } from "@lib/format";

/**
 * Displays the live market spread between Best Bid and Best Ask
 * with a centered glossy bar, matching Binance dark UI.
 */
export default function SpreadDisplay() {
  const { bestBid, bestAsk, spread } = useSpread();

  return (
    <div className="mx-auto w-full md:w-3/4 lg:w-1/2 text-center mt-4">
      <div className="flex items-center justify-center gap-6 bg-[#1a1a1a]/95 border border-[#222] rounded-lg px-6 py-3 shadow-lg backdrop-blur-sm font-medium">
        {/* Best Bid */}
        <span className="text-green-400">
          Best&nbsp;Bid:&nbsp;
          <span className="font-mono">
            {bestBid ? fmtPrice(bestBid) : "--"}
          </span>
        </span>

        {/* Spread */}
        <span className="text-gray-300">
          Spread&nbsp;
          <span className="font-semibold text-white">
            {spread ? fmtPrice(spread) : "--"}&nbsp;USDT
          </span>
        </span>

        {/* Best Ask */}
        <span className="text-red-400">
          Best&nbsp;Ask:&nbsp;
          <span className="font-mono">
            {bestAsk ? fmtPrice(bestAsk) : "--"}
          </span>
        </span>
      </div>
    </div>
  );
}
