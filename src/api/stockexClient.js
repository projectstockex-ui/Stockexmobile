import * as SecureStore from 'expo-secure-store';
import { API_URL, API_BASE_URL } from '../config';
import { mergeWalletWithNseBse } from '../utils/walletBalances';
import {
  binanceCandleSymbol,
  buildSyntheticChartCandles,
  getBinanceChartInterval,
  getKiteChartInterval,
  isCryptoInstrument,
  isForexInstrument,
  normalizeCandleRows,
  normalizeMobileChartInterval,
  resolveChartBasePrice,
  getChartIntervalSeconds,
} from '../utils/chartUtils';

const REQUEST_TIMEOUT_MS = 30000;

async function getStoredUser() {
  const raw = await SecureStore.getItemAsync('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Token from SecureStore key or embedded in stored user object (web parity). */
async function resolveAuthToken() {
  const direct = await SecureStore.getItemAsync('token');
  if (direct) return direct;
  const user = await getStoredUser();
  return user?.token || null;
}

async function parseResponse(response) {
  const text = await response.text();
  if (!text) return null;
  if (text.trimStart().startsWith('<')) {
    throw new Error(`Server returned HTML (status ${response.status}). Check API URL: ${API_BASE_URL}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response (status ${response.status})`);
  }
}

/**
 * Authenticated fetch to Stockex API — same routes as web client.
 */
export async function apiFetch(path, options = {}) {
  const token = await resolveAuthToken();
  if (!token && !options.skipAuth) {
    throw new Error('Not logged in — please login again');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers = {
    Accept: 'application/json',
    ...(options.body && !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      body:
        options.body && typeof options.body === 'object' && !(options.body instanceof FormData)
          ? JSON.stringify(options.body)
          : options.body,
    });
    const data = await parseResponse(response);
    if (!response.ok) {
      const msg = data?.message || data?.error || `Request failed (${response.status})`;
      const err = new Error(msg);
      err.status = response.status;
      err.code = data?.code;
      throw err;
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error(`Request timed out. Check server at ${API_BASE_URL}`);
    }
    throw e;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchWalletBundle() {
  const [walletRaw, nseBse] = await Promise.all([
    apiFetch('/user/wallet'),
    apiFetch('/user/funds/nse-bse-wallet').catch(() => null),
  ]);
  const wallet = mergeWalletWithNseBse(walletRaw, nseBse);
  return { wallet, nseBse, walletRaw };
}

export async function fetchGameSettings() {
  return apiFetch('/user/game-settings');
}

export async function fetchInstruments(params = {}) {
  const qs = new URLSearchParams();
  if (params.segment) qs.set('segment', params.segment);
  if (params.search) qs.set('search', params.search);
  if (params.displaySegment) qs.set('displaySegment', params.displaySegment);
  const q = qs.toString();
  return apiFetch(`/instruments/user${q ? `?${q}` : ''}`);
}

export async function fetchOpenPositions() {
  return apiFetch('/trading/positions?status=OPEN');
}

export async function fetchPendingOrders() {
  return apiFetch('/trading/pending-orders');
}

export async function fetchTradeHistory(limit = 50) {
  return apiFetch(`/trading/history?limit=${limit}`);
}

export async function fetchTradingWallet() {
  return apiFetch('/trading/wallet');
}

export async function placeOrder(orderData) {
  return apiFetch('/trading/order', { method: 'POST', body: orderData });
}

export async function closePosition(id, body = {}) {
  return apiFetch(`/trading/close/${id}`, { method: 'POST', body });
}

export async function cancelOrder(id) {
  return apiFetch(`/trading/cancel/${id}`, { method: 'POST', body: {} });
}

export async function walletTransfer(sourceWallet, targetWallet, amount, remarks = '') {
  return apiFetch('/user/wallet-transfer', {
    method: 'POST',
    body: { sourceWallet, targetWallet, amount: Number(amount), remarks },
  });
}

export async function internalTransfer(direction, amount) {
  return apiFetch('/user/funds/internal-transfer', {
    method: 'POST',
    body: { direction, amount: Number(amount) },
  });
}

export async function fetchFundLedger(limit = 50) {
  const data = await apiFetch(`/user/funds/ledger?limit=${limit}`);
  return Array.isArray(data) ? data : data?.entries || data?.ledger || [];
}

export async function fetchFundRequests() {
  const data = await apiFetch('/user/funds/fund-requests');
  return Array.isArray(data) ? data : data?.requests || [];
}

export async function fetchGamesWalletLedger(limit = 30) {
  const data = await apiFetch(`/user/games-wallet/ledger?limit=${limit}`);
  return Array.isArray(data) ? data : data?.entries || data?.ledger || [];
}

export async function fetchReferralAmounts() {
  return apiFetch('/user/referral-amounts');
}

export async function fetchReferralStats() {
  return apiFetch('/referral/stats');
}

export async function generateReferralCode() {
  return apiFetch('/referral/generate', { method: 'POST', body: {} });
}

export async function fetchUserProfile() {
  return apiFetch('/user/profile');
}

export async function fetchSubwalletTransferLedger(wallet, limit = 50) {
  const data = await apiFetch(
    `/user/funds/subwallet-transfer-ledger?wallet=${encodeURIComponent(wallet)}&limit=${limit}`
  );
  return Array.isArray(data?.entries) ? data.entries : Array.isArray(data) ? data : [];
}

export async function fetchMarginPreview(body) {
  return apiFetch('/trading/margin-preview', { method: 'POST', body });
}

export async function fetchChartCandles(instrument, interval = '15m', options = {}) {
  if (!instrument) return [];

  const chartInterval = normalizeMobileChartInterval(interval);
  const seedKey = `${instrument.symbol || ''}-${instrument.token || ''}-${chartInterval}`;
  const basePrice = resolveChartBasePrice(instrument, options.basePrice);

  const syntheticFallback = () => {
    if (!basePrice) return [];
    return buildSyntheticChartCandles(basePrice, chartInterval, 150, seedKey);
  };

  try {
    if (isCryptoInstrument(instrument)) {
      const sym = binanceCandleSymbol(instrument);
      if (!sym) return syntheticFallback();
      const binanceInterval = getBinanceChartInterval(chartInterval);
      const data = await apiFetch(
        `/binance/candles/${encodeURIComponent(sym)}?interval=${binanceInterval}&limit=500`
      );
      const candles = normalizeCandleRows(data);
      return candles.length > 0 ? candles : syntheticFallback();
    }

    if (isForexInstrument(instrument)) {
      const pair = String(instrument.pair || instrument.symbol || '').toUpperCase();
      if (!pair) return syntheticFallback();
      const binanceInterval = getBinanceChartInterval(chartInterval);
      const data = await apiFetch(
        `/forex/candles/${encodeURIComponent(pair)}?interval=${binanceInterval}&limit=500`
      );
      const candles = normalizeCandleRows(data);
      return candles.length > 0 ? candles : syntheticFallback();
    }

    const token = String(instrument.token || '');
    if (!token) return syntheticFallback();

    const kiteInterval = getKiteChartInterval(chartInterval);
    const res = await apiFetch(
      `/market/zerodha-history?token=${encodeURIComponent(token)}&interval=${encodeURIComponent(kiteInterval)}&daysBack=15&maxCandles=500`
    );
    const candles = normalizeCandleRows(res?.data);
    if (candles.length > 0) return candles;

    if (basePrice) {
      const step = getChartIntervalSeconds(chartInterval);
      const now = Math.floor(Date.now() / 1000);
      const currentCandle = {
        time: Math.floor(now / step) * step,
        open: basePrice,
        high: basePrice,
        low: basePrice,
        close: basePrice,
        volume: 0,
      };
      const synthetic = buildSyntheticChartCandles(basePrice, chartInterval, 120, seedKey);
      if (synthetic.length > 0) {
        const merged = [...synthetic];
        if (merged[merged.length - 1].time !== currentCandle.time) {
          merged.push(currentCandle);
        } else {
          merged[merged.length - 1] = currentCandle;
        }
        return merged;
      }
      return [currentCandle];
    }

    return [];
  } catch (e) {
    console.warn('[fetchChartCandles]', e.message);
    return syntheticFallback();
  }
}

export async function logoutUser() {
  try {
    await apiFetch('/user/logout', { method: 'POST', body: {} });
  } catch {
    /* ignore */
  }
  await SecureStore.deleteItemAsync('token');
  await SecureStore.deleteItemAsync('user');
}

export { getStoredUser, resolveAuthToken as getToken, API_BASE_URL };
