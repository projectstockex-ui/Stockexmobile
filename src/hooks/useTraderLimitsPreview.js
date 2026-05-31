import { useEffect, useState } from 'react';
import { fetchMarginPreview } from '../api/stockexClient';
import { isCryptoInstrument, isForexInstrument } from '../utils/chartUtils';

function resolveOrderSegment(instrument) {
  if (!instrument) return 'NSEFUT';
  if (isCryptoInstrument(instrument)) {
    return instrument.displaySegment || instrument.segment || 'CRYPTO';
  }
  if (isForexInstrument(instrument)) {
    return instrument.displaySegment || instrument.segment || 'FOREXFUT';
  }
  if (instrument.exchange === 'MCX') {
    return instrument.segment || 'MCXFUT';
  }
  return instrument.displaySegment || instrument.segment || 'NSEFUT';
}

function isOptionsInstrument(instrument) {
  const it = String(instrument?.instrumentType || '').toUpperCase();
  const ot = String(instrument?.optionType || '').toUpperCase();
  return it === 'OPTIONS' || it === 'OPT' || ot === 'CE' || ot === 'PE';
}

export function buildPreviewBody(instrument, side, qty, price) {
  const isOptions = isOptionsInstrument(instrument);
  const isUsdSpot = isCryptoInstrument(instrument) || isForexInstrument(instrument);
  const lotSize = Number(instrument?.lotSize) || 1;
  const qtyNum = Number(qty) || 0;
  const totalQuantity = isOptions ? qtyNum * lotSize : qtyNum;

  return {
    symbol: instrument.symbol,
    tradingSymbol: instrument.tradingSymbol || instrument.symbol,
    exchange: instrument.exchange,
    token: instrument.token != null ? String(instrument.token) : undefined,
    segment: resolveOrderSegment(instrument),
    instrumentType: instrument.instrumentType,
    optionType: instrument.optionType || null,
    strikePrice: instrument.strike || instrument.strikePrice || null,
    category: instrument.category,
    productType: 'MIS',
    side: String(side).toUpperCase(),
    quantity: totalQuantity,
    lots: isUsdSpot ? 1 : isOptions ? qtyNum : totalQuantity,
    lotSize: isUsdSpot ? lotSize : isOptions ? lotSize : 1,
    price: Number(price) || 0,
    leverage: 1,
    isCrypto: isCryptoInstrument(instrument),
    isForex: isForexInstrument(instrument),
  };
}

function buildLimitsBody(instrument, side, price) {
  return buildPreviewBody(instrument, side, 1, price);
}

export function useTraderLimitsPreview(instrument, side = 'BUY', price = 0) {
  const [limitsPreview, setLimitsPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!instrument || !price) {
      setLimitsPreview(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const data = await fetchMarginPreview(buildLimitsBody(instrument, side, price));
        if (!cancelled) setLimitsPreview(data);
      } catch {
        if (!cancelled) setLimitsPreview(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    instrument?.token,
    instrument?.symbol,
    instrument?.tradingSymbol,
    side,
    price,
  ]);

  return { limitsPreview, limitsLoading: loading, isOptions: instrument ? isOptionsInstrument(instrument) : false };
}

export { buildLimitsBody, isOptionsInstrument, resolveOrderSegment };
