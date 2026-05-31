import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { subscribeMarketSocket, getQuoteForInstrument } from '../services/marketSocket';
import { apiFetch } from '../api/stockexClient';

const MarketDataContext = createContext(null);

export function MarketDataProvider({ children, mode = 'nse' }) {
  const [marketData, setMarketData] = useState({});
  const modeLower = String(mode || 'nse').toLowerCase();

  useEffect(() => {
    const pending = {};
    let timer = null;

    const flush = () => {
      timer = null;
      const keys = Object.keys(pending);
      if (keys.length === 0) return;
      const batch = { ...pending };
      keys.forEach((k) => delete pending[k]);
      setMarketData((prev) => ({ ...prev, ...batch }));
    };

    const queue = (ticks) => {
      if (!ticks || typeof ticks !== 'object' || Array.isArray(ticks)) return;
      Object.assign(pending, ticks);
      if (!timer) timer = setTimeout(flush, 0);
    };

    const unsub = subscribeMarketSocket((event) => {
      if (event.type === 'market_tick') {
        if (modeLower === 'crypto' || modeLower === 'forex') return;
        queue(event.ticks);
      }
      if (event.type === 'crypto_tick') {
        if (modeLower === 'crypto') queue(event.ticks);
      }
      if (event.type === 'forex_tick') {
        if (modeLower === 'forex') queue(event.ticks);
      }
    });

    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [modeLower]);

  useEffect(() => {
    if (modeLower !== 'crypto') return;
    let cancelled = false;
    const loadPrices = async () => {
      try {
        const data = await apiFetch('/binance/prices');
        if (!cancelled && data && typeof data === 'object') {
          setMarketData((prev) => ({ ...prev, ...data }));
        }
      } catch {
        /* REST fallback optional */
      }
    };
    loadPrices();
    const id = setInterval(loadPrices, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [modeLower]);

  const value = useMemo(
    () => ({
      marketData,
      getLtp: (instrument) => {
        const q = getQuoteForInstrument(marketData, instrument);
        if (q?.ltp != null) return Number(q.ltp);
        if (q?.close != null) return Number(q.close);
        return null;
      },
      getQuote: (instrument) => getQuoteForInstrument(marketData, instrument),
    }),
    [marketData]
  );

  return <MarketDataContext.Provider value={value}>{children}</MarketDataContext.Provider>;
}

export function useMarketData() {
  const ctx = useContext(MarketDataContext);
  if (!ctx) return { marketData: {}, getLtp: () => null, getQuote: () => null };
  return ctx;
}
