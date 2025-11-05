"use client";

import { useEffect, useRef } from "react";
import { useOrderBookStore } from "@store/useOrderBookStore";
import { BINANCE_REST_DEPTH, BINANCE_WS } from "@lib/constants";

export function useBinanceSocket(symbol: string | undefined) {
  const { ingestSnapshot, applyDelta, addTrade, setConnection, resetOrderBook } =
    useOrderBookStore();

  const lastUpdateIdRef = useRef<number | null>(null);
  const depthWSRef = useRef<WebSocket | null>(null);
  const tradeWSRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | null>(null);
  const lastUIUpdate = useRef<number>(0);
  const preBufferRef = useRef<any[]>([]);

  const UPDATE_INTERVAL = 100; // ms - throttled UI refresh
  const RECONNECT_DELAY = 1500; // ms - reconnect wait

  useEffect(() => {
    if (!symbol) return;
    let isCancelled = false;

    async function initialize() {
      try {
        console.log(`🔄 Connecting Binance streams for ${symbol}...`);
        setConnection("reconnecting");
        resetOrderBook();

        // STEP 1️⃣: Open socket immediately
        const depthSocket = new WebSocket(
          `${BINANCE_WS}/${symbol.toLowerCase()}@depth@100ms`
        );
        depthWSRef.current = depthSocket;

        depthSocket.onopen = () => {
          console.log("✅ Depth socket connected");
        };

        // Buffer early messages before snapshot loads
        depthSocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          preBufferRef.current.push(data);
        };

        // STEP 2️⃣: Fetch REST snapshot
        const snapshotUrl = `${BINANCE_REST_DEPTH}?symbol=${symbol.toUpperCase()}&limit=1000`;
        const response = await fetch(snapshotUrl);
        const snapshot = await response.json();
        if (isCancelled) return;

        ingestSnapshot(snapshot.lastUpdateId, snapshot.bids, snapshot.asks);
        lastUpdateIdRef.current = snapshot.lastUpdateId;
        console.log("📦 Snapshot loaded:", snapshot.lastUpdateId);

        // STEP 3️⃣: Process buffered messages
        const buffered = preBufferRef.current;
        preBufferRef.current = [];
        buffered.forEach((msg) => {
          const { U, u, b, a } = msg;
          const lastId = lastUpdateIdRef.current ?? 0;
          if (u <= lastId) return;
          if (U <= lastId + 1 && u >= lastId + 1) {
            applyDelta("bids", b);
            applyDelta("asks", a);
            lastUpdateIdRef.current = u;
          }
        });

        // STEP 4️⃣: Handle live updates
        depthSocket.onmessage = async (event) => {
          const now = performance.now();
          const data = JSON.parse(event.data);
          const { U, u, b, a } = data;
          const lastId = lastUpdateIdRef.current ?? 0;

          // Skip outdated updates
          if (u <= lastId) return;

          // ✅ Perfect sequential update
          if (U <= lastId + 1 && u >= lastId + 1) {
            applyDelta("bids", b);
            applyDelta("asks", a);
            lastUpdateIdRef.current = u;

            // UI throttle
            if (now - lastUIUpdate.current >= UPDATE_INTERVAL) {
              lastUIUpdate.current = now;
            }
            return;
          }

          // ⚠️ Minor gap (≤10): apply without full reset
          if (U <= lastId + 10 && u >= lastId + 1) {
            console.warn(`⚠️ Minor gap (${U - lastId}) — applying anyway`);
            applyDelta("bids", b);
            applyDelta("asks", a);
            lastUpdateIdRef.current = u;
            return;
          }

          // 🚨 Major desync: re-fetch snapshot
          console.warn("🚨 Large desync detected — fetching new snapshot...");
          await fetchSnapshotAgain();
        };

        // STEP 5️⃣: Trade socket
        const tradeSocket = new WebSocket(
          `${BINANCE_WS}/${symbol.toLowerCase()}@aggTrade`
        );
        tradeWSRef.current = tradeSocket;

        tradeSocket.onopen = () => {
          console.log("✅ Trade socket connected");
          setConnection("connected");
        };

        tradeSocket.onmessage = (event) => {
          const t = JSON.parse(event.data);
          addTrade({
            id: t.a.toString(),
            price: Number(t.p),
            qty: Number(t.q),
            time: t.T,
            isBuyerMaker: t.m,
          });
        };

        // STEP 6️⃣: Reconnect handler
        const handleReconnect = () => {
          setConnection("reconnecting");
          if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
          reconnectTimer.current = setTimeout(() => {
            console.log("♻️ Reconnecting Binance sockets...");
            initialize();
          }, RECONNECT_DELAY);
        };

        depthSocket.onclose = handleReconnect;
        depthSocket.onerror = handleReconnect;
        tradeSocket.onclose = handleReconnect;
        tradeSocket.onerror = handleReconnect;

        // STEP 7️⃣: Fetch fresh snapshot when out of sync
        async function fetchSnapshotAgain() {
          try {
            setConnection("reconnecting");
            const url = `${BINANCE_REST_DEPTH}?symbol=${symbol?.toUpperCase()}&limit=1000`;
            const res = await fetch(url);
            const fresh = await res.json();
            ingestSnapshot(fresh.lastUpdateId, fresh.bids, fresh.asks);
            lastUpdateIdRef.current = fresh.lastUpdateId;
            console.log("✅ Resynced snapshot:", fresh.lastUpdateId);
            setConnection("connected");
          } catch (err) {
            console.error("❌ Snapshot re-fetch failed:", err);
          }
        }
      } catch (err) {
        console.error("❌ Socket init failed:", err);
      }
    }

    initialize();

    return () => {
      isCancelled = true;
      clearTimeout(reconnectTimer.current ?? undefined);
      depthWSRef.current?.close();
      tradeWSRef.current?.close();
    };
  }, [symbol, ingestSnapshot, applyDelta, addTrade, setConnection, resetOrderBook]);
}
