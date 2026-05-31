import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config';
import { isCryptoInstrument, isForexInstrument } from '../utils/chartUtils';

let socket = null;
let refCount = 0;
const listeners = new Set();

function getSocket() {
  if (!socket) {
    socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
    });
    socket.on('market_tick', (ticks) => {
      if (ticks && typeof ticks === 'object') notify({ type: 'market_tick', ticks });
    });
    socket.on('crypto_tick', (ticks) => {
      if (ticks && typeof ticks === 'object') notify({ type: 'crypto_tick', ticks });
    });
    socket.on('forex_tick', (ticks) => {
      if (ticks && typeof ticks === 'object') notify({ type: 'forex_tick', ticks });
    });
    socket.on('trade_update', (data) => {
      notify({ type: 'trade_update', data });
    });
  }
  return socket;
}

function notify(event) {
  listeners.forEach((fn) => {
    try {
      fn(event);
    } catch (e) {
      console.warn('[marketSocket]', e?.message);
    }
  });
}

/** Subscribe to socket events. Returns unsubscribe fn. */
export function subscribeMarketSocket(handler) {
  refCount += 1;
  getSocket();
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
    refCount -= 1;
    if (refCount <= 0 && socket) {
      socket.disconnect();
      socket = null;
      refCount = 0;
    }
  };
}

function deriveMcxBaseSymbol(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (!s) return '';
  const noSuffix = s.replace(/(?:FUT|CE|PE)$/i, '');
  const dated = noSuffix.match(/^([A-Z]+?)(?:[FGHJKMNQUVXZ])?\d{1,2}[A-Z]{3}/i);
  if (dated?.[1]) return dated[1];
  const alphaPrefix = noSuffix.match(/^[A-Z]+/);
  if (alphaPrefix?.[0]) return alphaPrefix[0];
  return s.match(/^[A-Z]+/)?.[0] || '';
}

export function getQuoteForInstrument(marketData, instrument) {
  if (!instrument || !marketData) return null;

  if (isCryptoInstrument(instrument)) {
    const pair = String(instrument.pair || '').trim().toUpperCase();
    const sym = String(instrument.symbol || instrument.tradingSymbol || '').trim().toUpperCase();
    const keys = [pair, sym, sym ? `${sym}USDT` : '', instrument.token, instrument.tradingSymbol].filter(Boolean);
    for (const k of keys) {
      const q = marketData[k] ?? marketData[String(k).toUpperCase()] ?? marketData[String(k).toLowerCase()];
      if (q?.ltp != null || q?.close != null) return q;
    }
    return null;
  }

  if (isForexInstrument(instrument)) {
    const pair = String(instrument.pair || instrument.symbol || '').toUpperCase();
    if (pair && marketData[pair]) return marketData[pair];
    return null;
  }

  const token = instrument.token != null ? String(instrument.token) : '';
  if (token) {
    const byToken = marketData[token] ?? marketData[Number.parseInt(token, 10)];
    if (byToken) return byToken;
  }

  const sym = String(instrument.symbol || '').trim().toUpperCase();
  const tsym = String(instrument.tradingSymbol || '').trim().toUpperCase();
  const mcxBase = deriveMcxBaseSymbol(tsym || sym);
  const rows = Object.values(marketData);
  return (
    rows.find((r) => tsym && String(r?.tradingSymbol || '').trim().toUpperCase() === tsym) ||
    rows.find((r) => sym && String(r?.symbol || '').trim().toUpperCase() === sym) ||
    (mcxBase
      ? rows.find((r) => {
          const rs = String(r?.symbol || '').trim().toUpperCase();
          const rt = String(r?.tradingSymbol || '').trim().toUpperCase();
          return rs === mcxBase || rt.startsWith(mcxBase);
        })
      : null) ||
    marketData[sym] ||
    marketData[tsym] ||
    null
  );
}
