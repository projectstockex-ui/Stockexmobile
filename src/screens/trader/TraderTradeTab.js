import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { fetchMarginPreview, placeOrder } from '../../api/stockexClient';
import { useClient } from '../../context/ClientContext';
import { useMarketData } from '../../context/MarketDataContext';
import TraderMarginPanel from '../../components/trader/TraderMarginPanel';
import SegmentTabBar from '../../components/trader/SegmentTabBar';
import { stockexColors } from '../../theme/stockexTheme';
import { TRADER_MODES } from '../../constants/traderModes';
import { isCryptoInstrument, isForexInstrument } from '../../utils/chartUtils';
import { getWalletForMode } from '../../utils/walletBalances';
import { useTraderLimitsPreview, buildPreviewBody, isOptionsInstrument, resolveOrderSegment } from '../../hooks/useTraderLimitsPreview';

export default function TraderTradeTab({ mode, instrument, onOrderPlaced }) {
  const { refreshWallets, walletData } = useClient();
  const { getLtp, getQuote } = useMarketData();
  const traderMode = TRADER_MODES[mode?.toUpperCase()] || TRADER_MODES.NSE;
  const [side, setSide] = useState('BUY');
  const [orderType, setOrderType] = useState('MARKET');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [marginPreview, setMarginPreview] = useState(null);

  const sym = instrument?.tradingSymbol || instrument?.symbol;
  const liveLtp = instrument ? getLtp(instrument) : null;
  const displayLtp = liveLtp ?? (instrument?.ltp != null ? Number(instrument.ltp) : null);
  const { limitsPreview: tradeLimits, limitsLoading: limitsLoadingHook, isOptions: isOptionsFromHook } =
    useTraderLimitsPreview(instrument, side, displayLtp || Number(instrument?.ltp) || 1);
  const limitsPreview = tradeLimits;
  const isOptions = instrument ? isOptionsInstrument(instrument) : isOptionsFromHook;
  const isUsdSpot = instrument
    ? isCryptoInstrument(instrument) || isForexInstrument(instrument)
    : false;
  const wallet = useMemo(() => getWalletForMode(walletData, mode), [walletData, mode]);

  const quote = instrument ? getQuote(instrument) : null;
  const bid = quote?.bid ?? quote?.bidPrice ?? displayLtp;
  const ask = quote?.ask ?? quote?.askPrice ?? displayLtp;
  const sidePrice =
    orderType === 'MARKET'
      ? side === 'BUY'
        ? ask
        : bid
      : Number(price) || displayLtp || 0;

  useEffect(() => {
    if (!instrument || !displayLtp) {
      setMarginPreview(null);
      return;
    }
    const qtyNum = Number(quantity);
    if (!qtyNum || qtyNum <= 0) {
      setMarginPreview(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const body = buildPreviewBody(instrument, side, quantity, sidePrice || displayLtp);
        const data = await fetchMarginPreview(body);
        if (!cancelled) setMarginPreview(data);
      } catch (e) {
        if (!cancelled) {
          setMarginPreview({
            canPlace: false,
            lotsError: e.message || 'Unable to load margin preview',
          });
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [instrument, mode, side, quantity, sidePrice, displayLtp, orderType]);

  const submit = async () => {
    if (!instrument) {
      Alert.alert('Select instrument', 'Pick a symbol from Quotes tab first');
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      Alert.alert('Error', 'Enter valid quantity');
      return;
    }
    if (marginPreview && marginPreview.canPlace === false) {
      Alert.alert('Cannot place order', marginPreview.lotsError || 'Insufficient margin or invalid quantity');
      return;
    }
    setLoading(true);
    try {
      const lotSize = Number(instrument.lotSize) || 1;
      const orderQty = isOptions ? qty * lotSize : qty;
      const body = {
        symbol: sym,
        tradingSymbol: sym,
        side,
        orderType,
        quantity: orderQty,
        lots: isUsdSpot ? 1 : isOptions ? qty : orderQty,
        segment: resolveOrderSegment(instrument),
        exchange:
          instrument.exchange ||
          (isCryptoInstrument(instrument) ? 'BINANCE' : isForexInstrument(instrument) ? 'FOREX' : 'NSE'),
        instrumentType: instrument.instrumentType || (isCryptoInstrument(instrument) ? 'CRYPTO' : 'FUT'),
        token: instrument.token,
        productType: 'MIS',
        price: orderType === 'LIMIT' ? Number(price) : sidePrice || displayLtp,
      };
      await placeOrder(body);
      Alert.alert('Success', 'Order placed');
      setQuantity('1');
      setPrice('');
      await refreshWallets();
      onOrderPlaced?.();
    } catch (e) {
      Alert.alert('Order failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={styles.title}>Place Order</Text>
      <Text style={styles.mode}>{traderMode.label}</Text>

      {instrument ? (
        <View style={styles.instCard}>
          <Text style={styles.instSym}>{sym}</Text>
          <Text style={styles.instName}>{instrument.name}</Text>
          <View style={styles.bidAskRow}>
            <View style={styles.bidAskBox}>
              <Text style={styles.bidAskLabel}>Bid</Text>
              <Text style={[styles.bidAskVal, { color: stockexColors.red }]}>
                {bid != null ? Number(bid).toFixed(2) : '—'}
              </Text>
            </View>
            <View style={styles.bidAskBox}>
              <Text style={styles.bidAskLabel}>Ask</Text>
              <Text style={[styles.bidAskVal, { color: stockexColors.green }]}>
                {ask != null ? Number(ask).toFixed(2) : '—'}
              </Text>
            </View>
            <View style={styles.bidAskBox}>
              <Text style={styles.bidAskLabel}>LTP</Text>
              <Text style={[styles.bidAskVal, { color: traderMode.color }]}>
                {displayLtp != null ? displayLtp.toFixed(2) : '—'}
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <Text style={styles.hint}>Go to Quotes tab and tap an instrument</Text>
      )}

      <TraderMarginPanel
        modeColor={traderMode.color}
        wallet={wallet}
        preview={marginPreview}
        limitsPreview={limitsPreview}
        loading={previewLoading}
        isOptions={isOptions}
      />

      <View style={styles.sideRow}>
        {['BUY', 'SELL'].map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.sideBtn, side === s && (s === 'BUY' ? styles.buyOn : styles.sellOn)]}
            onPress={() => setSide(s)}
          >
            <Text style={styles.sideBtnText}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <SegmentTabBar
        embedded
        tabs={[
          { id: 'MARKET', label: 'MARKET' },
          { id: 'LIMIT', label: 'LIMIT' },
        ]}
        activeId={orderType}
        onChange={setOrderType}
        accentColor={stockexColors.blue}
      />

      <Text style={[styles.label, { marginTop: 16 }]}>
        {isOptions ? 'Quantity (lots)' : isUsdSpot ? 'Quantity' : 'Quantity (qty)'}
      </Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
        placeholderTextColor={stockexColors.textDim}
      />
      {isOptions && marginPreview?.lotSize ? (
        <Text style={styles.helper}>
          Total Qty = {quantity || 0} lot(s) × {marginPreview.lotSize} ={' '}
          {(Number(quantity) || 0) * Number(marginPreview.lotSize)} Qty
        </Text>
      ) : null}

      {orderType === 'LIMIT' && (
        <>
          <Text style={styles.label}>Limit Price</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
            placeholderTextColor={stockexColors.textDim}
          />
        </>
      )}

      <TouchableOpacity
        style={[styles.submit, { backgroundColor: side === 'BUY' ? stockexColors.green : stockexColors.red }]}
        onPress={submit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>
            {side} {sym || ''}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  title: { color: stockexColors.text, fontSize: 18, fontWeight: '800' },
  mode: { color: stockexColors.textMuted, marginBottom: 16 },
  instCard: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  instSym: { color: stockexColors.text, fontSize: 18, fontWeight: '800' },
  instName: { color: stockexColors.textMuted, fontSize: 12 },
  bidAskRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  bidAskBox: {
    flex: 1,
    backgroundColor: stockexColors.bg,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  bidAskLabel: { color: stockexColors.textDim, fontSize: 10 },
  bidAskVal: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  hint: { color: stockexColors.yellow, marginBottom: 16 },
  sideRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  sideBtn: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: stockexColors.border,
  },
  buyOn: { backgroundColor: stockexColors.green, borderColor: stockexColors.green },
  sellOn: { backgroundColor: stockexColors.red, borderColor: stockexColors.red },
  sideBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  label: { color: stockexColors.textMuted, fontSize: 12, marginBottom: 6 },
  helper: { color: stockexColors.textDim, fontSize: 11, marginBottom: 12, marginTop: -8 },
  input: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 10,
    padding: 14,
    color: stockexColors.text,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  submit: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8, minHeight: 52, justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
