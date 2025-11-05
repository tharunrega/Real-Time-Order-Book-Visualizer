"use client";
import { create } from "zustand";

export type Side = "bids" | "asks";

export interface Trade {
  id: string;          // ✅ Always string (consistent with toString() in WS)
  price: number;
  qty: number;
  time: number;
  isBuyerMaker: boolean;
}

type ConnectionStatus = "connected" | "reconnecting" | "disconnected";

interface OrderBookState {
  symbol: string;
  bids: Map<number, number>;
  asks: Map<number, number>;
  trades: Trade[];
  connection: ConnectionStatus;

  setSymbol: (symbol: string) => void;
  setConnection: (status: ConnectionStatus) => void;
  ingestSnapshot: (
    lastUpdateId: number,
    bids: [string, string][],   // ✅ accept string tuples
    asks: [string, string][]    // ✅ accept string tuples
  ) => void;
  applyDelta: (side: Side, updates: [string, string][]) => void; // ✅ same fix
  addTrade: (trade: Trade) => void;
  resetOrderBook: () => void;
}

export const useOrderBookStore = create<OrderBookState>((set) => ({
  symbol: "BTCUSDT",
  bids: new Map(),
  asks: new Map(),
  trades: [],
  connection: "disconnected",

  setSymbol: (symbol) => set({ symbol }),
  setConnection: (status) => set({ connection: status }),

  ingestSnapshot: (_, bids, asks) =>
    set({
      bids: new Map(bids.map(([p, q]) => [Number(p), Number(q)])),
      asks: new Map(asks.map(([p, q]) => [Number(p), Number(q)])),
    }),

  applyDelta: (side, updates) =>
    set((state) => {
      const map = side === "bids" ? new Map(state.bids) : new Map(state.asks);
      updates.forEach(([p, q]) => {
        const price = Number(p);
        const qty = Number(q);
        if (qty === 0) map.delete(price);
        else map.set(price, qty);
      });
      return side === "bids" ? { bids: map } : { asks: map };
    }),

  addTrade: (trade) =>
    set((state) => ({
      trades: [trade, ...state.trades].slice(0, 50),
    })),

  resetOrderBook: () =>
    set({
      bids: new Map(),
      asks: new Map(),
      trades: [],
      connection: "reconnecting",
    }),
}));
