import { fetchInstruments } from '../api/stockexClient';

export const DEFAULT_CRYPTO_SPOT = [
  { symbol: 'BTC', name: 'Bitcoin', exchange: 'BINANCE', pair: 'BTCUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'ETH', name: 'Ethereum', exchange: 'BINANCE', pair: 'ETHUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'BNB', name: 'Binance Coin', exchange: 'BINANCE', pair: 'BNBUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'XRP', name: 'Ripple', exchange: 'BINANCE', pair: 'XRPUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'SOL', name: 'Solana', exchange: 'BINANCE', pair: 'SOLUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'DOGE', name: 'Dogecoin', exchange: 'BINANCE', pair: 'DOGEUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'ADA', name: 'Cardano', exchange: 'BINANCE', pair: 'ADAUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'POL', name: 'Polygon', exchange: 'BINANCE', pair: 'POLUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'LTC', name: 'Litecoin', exchange: 'BINANCE', pair: 'LTCUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'AVAX', name: 'Avalanche', exchange: 'BINANCE', pair: 'AVAXUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'LINK', name: 'Chainlink', exchange: 'BINANCE', pair: 'LINKUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'DOT', name: 'Polkadot', exchange: 'BINANCE', pair: 'DOTUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'ATOM', name: 'Cosmos', exchange: 'BINANCE', pair: 'ATOMUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'UNI', name: 'Uniswap', exchange: 'BINANCE', pair: 'UNIUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'XLM', name: 'Stellar', exchange: 'BINANCE', pair: 'XLMUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'SHIB', name: 'Shiba Inu', exchange: 'BINANCE', pair: 'SHIBUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'TRX', name: 'Tron', exchange: 'BINANCE', pair: 'TRXUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
  { symbol: 'APT', name: 'Aptos', exchange: 'BINANCE', pair: 'APTUSDT', isCrypto: true, segment: 'CRYPTO', instrumentType: 'CRYPTO' },
];

export const DEFAULT_FOREX_INSTRUMENTS = [
  { symbol: 'EURUSD', name: 'Euro / US Dollar', exchange: 'FOREX', pair: 'EURUSD', token: 'EURUSD', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'GBPUSD', name: 'British Pound / US Dollar', exchange: 'FOREX', pair: 'GBPUSD', token: 'GBPUSD', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'AUDUSD', name: 'Australian Dollar / US Dollar', exchange: 'FOREX', pair: 'AUDUSD', token: 'AUDUSD', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'USDJPY', name: 'US Dollar / Japanese Yen', exchange: 'FOREX', pair: 'USDJPY', token: 'USDJPY', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'USDCHF', name: 'US Dollar / Swiss Franc', exchange: 'FOREX', pair: 'USDCHF', token: 'USDCHF', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'USDCAD', name: 'US Dollar / Canadian Dollar', exchange: 'FOREX', pair: 'USDCAD', token: 'USDCAD', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'NZDUSD', name: 'New Zealand Dollar / US Dollar', exchange: 'FOREX', pair: 'NZDUSD', token: 'NZDUSD', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'EURGBP', name: 'Euro / British Pound', exchange: 'FOREX', pair: 'EURGBP', token: 'EURGBP', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'EURJPY', name: 'Euro / Japanese Yen', exchange: 'FOREX', pair: 'EURJPY', token: 'EURJPY', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'GBPJPY', name: 'British Pound / Japanese Yen', exchange: 'FOREX', pair: 'GBPJPY', token: 'GBPJPY', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
  { symbol: 'USDINR', name: 'US Dollar / Indian Rupee', exchange: 'FOREX', pair: 'USDINR', token: 'USDINR', isForex: true, instrumentType: 'CURRENCY', segment: 'FOREXFUT', displaySegment: 'FOREXFUT' },
];

export const TRADER_SEGMENT_TABS = {
  nse: [
    { id: 'NSEFUT', label: 'NSEFUT' },
    { id: 'NSEOPT', label: 'NSEOPT' },
    { id: 'NSE-EQ', label: 'NSE EQ' },
  ],
  mcx: [
    { id: 'MCXFUT', label: 'MCXFUT' },
    { id: 'MCXOPT', label: 'MCXOPT' },
  ],
  crypto: [
    { id: 'CRYPTO', label: 'Spot' },
    { id: 'CRYPTOFUT', label: 'CRYPTOFUT' },
    { id: 'CRYPTOOPT', label: 'CRYPTOOPT' },
  ],
  forex: [
    { id: 'FOREXFUT', label: 'FOREXFUT' },
    { id: 'FOREXOPT', label: 'FOREXOPT' },
  ],
};

function filterLocalList(list, search) {
  if (!search.trim()) return list;
  const q = search.toLowerCase();
  return list.filter(
    (i) =>
      String(i.symbol || '').toLowerCase().includes(q) ||
      String(i.name || '').toLowerCase().includes(q) ||
      String(i.pair || '').toLowerCase().includes(q) ||
      String(i.tradingSymbol || '').toLowerCase().includes(q)
  );
}

export async function loadTraderInstruments(mode, activeSegment, search = '') {
  const m = String(mode || 'nse').toLowerCase();
  const seg = activeSegment || TRADER_SEGMENT_TABS[m]?.[0]?.id;

  if (m === 'crypto') {
    if (seg === 'CRYPTO') {
      return filterLocalList(DEFAULT_CRYPTO_SPOT, search);
    }
    const data = await fetchInstruments({
      segment: seg,
      search: search.trim() || undefined,
    });
    return Array.isArray(data) ? data : data?.instruments || [];
  }

  if (m === 'forex') {
    if (seg === 'FOREXFUT') {
      const local = filterLocalList(DEFAULT_FOREX_INSTRUMENTS, search);
      if (local.length > 0 || search.trim()) return local;
    }
    const data = await fetchInstruments({
      segment: seg,
      search: search.trim() || undefined,
    });
    const apiList = Array.isArray(data) ? data : data?.instruments || [];
    if (seg === 'FOREXFUT' && apiList.length === 0) {
      return filterLocalList(DEFAULT_FOREX_INSTRUMENTS, search);
    }
    return apiList;
  }

  const data = await fetchInstruments({
    segment: seg,
    search: search.trim() || undefined,
  });
  return Array.isArray(data) ? data : data?.instruments || [];
}

export function getDefaultSegmentForMode(mode) {
  const m = String(mode || 'nse').toLowerCase();
  return TRADER_SEGMENT_TABS[m]?.[0]?.id || 'NSEFUT';
}
