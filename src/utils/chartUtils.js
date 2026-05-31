/** Chart helpers — ported from web UserDashboard.jsx */

export function normalizeMobileChartInterval(interval) {
  const iv = String(interval || '15m').toUpperCase();
  if (iv === '5M' || iv === '5MINUTE' || iv === '5MIN') return 'FIVE_MINUTE';
  if (iv === '1H' || iv === '60M' || iv === '60MINUTE' || iv === '1HOUR') return 'ONE_HOUR';
  if (iv === '1M' || iv === 'MINUTE' || iv === '1MIN') return 'ONE_MINUTE';
  if (iv === '30M' || iv === '30MINUTE') return 'THIRTY_MINUTE';
  if (iv === '1D' || iv === 'DAY') return 'ONE_DAY';
  return 'FIFTEEN_MINUTE';
}

export function getChartIntervalSeconds(interval) {
  const map = {
    ONE_MINUTE: 60,
    FIVE_MINUTE: 300,
    FIFTEEN_MINUTE: 900,
    THIRTY_MINUTE: 1800,
    ONE_HOUR: 3600,
    ONE_DAY: 86400,
  };
  return map[normalizeMobileChartInterval(interval)] || 900;
}

export function getKiteChartInterval(interval) {
  const map = {
    ONE_MINUTE: 'minute',
    FIVE_MINUTE: '5minute',
    FIFTEEN_MINUTE: '15minute',
    THIRTY_MINUTE: '30minute',
    ONE_HOUR: '60minute',
    ONE_DAY: 'day',
  };
  return map[normalizeMobileChartInterval(interval)] || '15minute';
}

export function getBinanceChartInterval(interval) {
  const map = {
    ONE_MINUTE: '1m',
    FIVE_MINUTE: '5m',
    FIFTEEN_MINUTE: '15m',
    THIRTY_MINUTE: '30m',
    ONE_HOUR: '1h',
    ONE_DAY: '1d',
  };
  return map[normalizeMobileChartInterval(interval)] || '15m';
}

export function binanceCandleSymbol(instrument) {
  if (!instrument) return '';
  const pair = String(instrument.pair || '').trim();
  if (pair && pair.toUpperCase().endsWith('USDT')) return pair.toUpperCase();
  const sym = String(instrument.symbol || instrument.tradingSymbol || '').trim().toUpperCase();
  if (!sym) return '';
  return sym.endsWith('USDT') ? sym : `${sym}USDT`;
}

export function isForexInstrument(inst) {
  if (!inst) return false;
  const seg = String(inst.segment || '').toUpperCase();
  const ds = String(inst.displaySegment || '').toUpperCase();
  return (
    inst.isForex === true ||
    inst.exchange === 'FOREX' ||
    seg === 'FOREX' ||
    seg === 'FOREXFUT' ||
    seg === 'FOREXOPT' ||
    ds === 'FOREX' ||
    ds === 'FOREXFUT' ||
    ds === 'FOREXOPT'
  );
}

export function isCryptoInstrument(inst) {
  if (!inst) return false;
  if (isForexInstrument(inst)) return false;
  return inst.isCrypto === true || inst.exchange === 'BINANCE';
}

function chartSeedRand(seed, index) {
  const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function buildSyntheticChartCandles(basePrice, interval, count = 150, seedKey = '') {
  const bp = Number(basePrice);
  if (!Number.isFinite(bp) || bp <= 0) return [];
  let seed = 1;
  const sk = String(seedKey || bp);
  for (let i = 0; i < sk.length; i++) seed = (seed * 31 + sk.charCodeAt(i)) >>> 0;
  const step = getChartIntervalSeconds(interval);
  const now = Math.floor(Date.now() / 1000);
  const vol = Math.max(bp * 0.0015, 0.01);
  const candles = [];
  for (let i = count; i >= 0; i--) {
    const time = Math.floor((now - i * step) / step) * step;
    const r1 = chartSeedRand(seed, i * 3);
    const r2 = chartSeedRand(seed, i * 3 + 1);
    const r3 = chartSeedRand(seed, i * 3 + 2);
    const drift = (r1 - 0.5) * vol;
    const open = bp + drift * (i / Math.max(count, 1));
    const close = open + (r2 - 0.5) * vol;
    candles.push({
      time,
      open,
      high: Math.max(open, close) + r3 * vol * 0.25,
      low: Math.min(open, close) - chartSeedRand(seed, i * 3 + 3) * vol * 0.25,
      close,
      volume: Math.floor(chartSeedRand(seed, i * 5) * 5000) + 100,
    });
  }
  const seen = new Set();
  return candles
    .filter((c) => {
      if (seen.has(c.time)) return false;
      seen.add(c.time);
      return true;
    })
    .sort((a, b) => a.time - b.time);
}

export function normalizeCandleRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((c) => {
      let time = Number(c.time ?? c.timestamp ?? c.t);
      if (!Number.isFinite(time)) return null;
      if (time > 1e12) time = Math.floor(time / 1000);
      const open = Number(c.open ?? c.o);
      const high = Number(c.high ?? c.h);
      const low = Number(c.low ?? c.l);
      const close = Number(c.close ?? c.c);
      if (!Number.isFinite(close)) return null;
      return {
        time,
        open: Number.isFinite(open) ? open : close,
        high: Number.isFinite(high) ? high : close,
        low: Number.isFinite(low) ? low : close,
        close,
        volume: Number(c.volume ?? c.v ?? 0) || 0,
      };
    })
    .filter(Boolean);
}

export function resolveChartBasePrice(instrument, basePrice) {
  const fromArg = Number(basePrice);
  if (Number.isFinite(fromArg) && fromArg > 0) return fromArg;
  const fromInst = Number(
    instrument?.ltp ?? instrument?.lastPrice ?? instrument?.close ?? instrument?.previousClose
  );
  if (Number.isFinite(fromInst) && fromInst > 0) return fromInst;
  return null;
}
