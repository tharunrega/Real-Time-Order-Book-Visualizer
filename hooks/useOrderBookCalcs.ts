"use client";

import { useMemo } from "react";
import { useOrderBookStore } from "@store/useOrderBookStore";

/**
 * Computes sorted bids/asks, totals, and spread values from Zustand store.
 * This hook is purely derived state — no side effects.
 */
export function useOrderBookCalcs() {
  const bidsMap = useOrderBookStore((s) => s.bids);
  const asksMap = useOrderBookStore((s) => s.asks);

  // ---- Sort bids (DESC) ----
  const sortedBids = useMemo(() => {
    const arr = Array.from(bidsMap.entries());
    arr.sort((a, b) => b[0] - a[0]);
    return arr;
  }, [bidsMap]);

  // ---- Sort asks (ASC) ----
  const sortedAsks = useMemo(() => {
    const arr = Array.from(asksMap.entries());
    arr.sort((a, b) => a[0] - b[0]);
    return arr;
  }, [asksMap]);

  // ---- Add cumulative totals ----
  const bidsWithTotals = useMemo(() => {
    let cumulative = 0;
    return sortedBids.map(([price, qty]) => {
      cumulative += qty;
      return { price, qty, total: cumulative };
    });
  }, [sortedBids]);

  const asksWithTotals = useMemo(() => {
    let cumulative = 0;
    return sortedAsks.map(([price, qty]) => {
      cumulative += qty;
      return { price, qty, total: cumulative };
    });
  }, [sortedAsks]);

  // ---- Derived metrics ----
  const bestBid = bidsWithTotals.length ? bidsWithTotals[0].price : null;
  const bestAsk = asksWithTotals.length ? asksWithTotals[0].price : null;
  const spread =
    bestBid !== null && bestAsk !== null ? bestAsk - bestBid : null;

  const maxBidTotal =
    bidsWithTotals.length > 0
      ? Math.max(...bidsWithTotals.map((r) => r.total))
      : 0;

  const maxAskTotal =
    asksWithTotals.length > 0
      ? Math.max(...asksWithTotals.map((r) => r.total))
      : 0;

  return {
    bidsWithTotals,
    asksWithTotals,
    bestBid,
    bestAsk,
    spread,
    maxBidTotal,
    maxAskTotal,
  };
}

/**
 * Extracts only spread-related info from useOrderBookCalcs().
 * Useful for SpreadDisplay component.
 */
export function useSpread() {
  const { bestBid, bestAsk, spread } = useOrderBookCalcs();
  return { bestBid, bestAsk, spread };
}
