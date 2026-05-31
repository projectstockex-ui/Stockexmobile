import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { fetchChartCandles } from '../../api/stockexClient';
import { useClient } from '../../context/ClientContext';
import { useMarketData } from '../../context/MarketDataContext';
import TraderMarginPanel from '../../components/trader/TraderMarginPanel';
import { buildChartHtml } from '../../utils/chartHtml';
import {
  buildSyntheticChartCandles,
  normalizeMobileChartInterval,
} from '../../utils/chartUtils';
import { getWalletForMode } from '../../utils/walletBalances';
import { useTraderLimitsPreview } from '../../hooks/useTraderLimitsPreview';
import { stockexColors } from '../../theme/stockexTheme';
import { TRADER_MODES } from '../../constants/traderModes';

const INTERVALS = ['5m', '15m', '1h'];

export default function TraderChartTab({ mode, instrument, onBuySell }) {
  const traderMode = TRADER_MODES[mode?.toUpperCase()] || TRADER_MODES.NSE;
  const { walletData } = useClient();
  const { getLtp } = useMarketData();
  const [candles, setCandles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chartInterval, setChartInterval] = useState('15m');

  const sym = instrument?.tradingSymbol || instrument?.symbol;
  const liveLtp = instrument ? getLtp(instrument) : null;
  const displayLtp = liveLtp ?? (instrument?.ltp != null ? Number(instrument.ltp) : null);
  const wallet = useMemo(() => getWalletForMode(walletData, mode), [walletData, mode]);
  const { limitsPreview, limitsLoading, isOptions } = useTraderLimitsPreview(
    instrument,
    'BUY',
    displayLtp || Number(instrument?.ltp) || 1
  );

  useEffect(() => {
    let cancelled = false;

    async function loadChart() {
      if (!instrument) {
        setCandles([]);
        return;
      }

      setLoading(true);
      const price = displayLtp;
      const seedKey = `${sym}-${instrument.token || ''}-${chartInterval}`;

      try {
        let data = await fetchChartCandles(instrument, chartInterval, { basePrice: price });
        if ((!data || data.length === 0) && price) {
          data = buildSyntheticChartCandles(
            price,
            normalizeMobileChartInterval(chartInterval),
            150,
            seedKey
          );
        }
        if (!cancelled) setCandles(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled && price) {
          setCandles(
            buildSyntheticChartCandles(
              price,
              normalizeMobileChartInterval(chartInterval),
              150,
              seedKey
            )
          );
        } else if (!cancelled) {
          setCandles([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadChart();
    return () => {
      cancelled = true;
    };
  }, [instrument, chartInterval, displayLtp, sym]);

  const html = useMemo(
    () => buildChartHtml(candles, traderMode.color),
    [candles, traderMode.color]
  );

  if (!instrument) {
    return (
      <View style={styles.center}>
        <Text style={styles.hint}>Select an instrument from Quotes tab</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sym} numberOfLines={1}>
            {sym}
          </Text>
          <Text style={[styles.ltp, { color: traderMode.color }]}>
            {displayLtp != null ? displayLtp.toFixed(2) : '—'}
          </Text>
        </View>
        <View style={styles.intervalRow}>
          {INTERVALS.map((iv) => (
            <TouchableOpacity
              key={iv}
              style={[
                styles.ivChip,
                chartInterval === iv && {
                  backgroundColor: traderMode.color,
                  borderColor: traderMode.color,
                },
              ]}
              onPress={() => setChartInterval(iv)}
              activeOpacity={0.85}
            >
              <Text style={[styles.ivText, chartInterval === iv && styles.ivTextOn]}>{iv}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.chartWrap}>
        {loading && candles.length === 0 ? (
          <ActivityIndicator color={traderMode.color} style={styles.loader} />
        ) : candles.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.hint}>Waiting for price data…</Text>
          </View>
        ) : (
          <WebView
            key={`${sym}-${chartInterval}-${candles.length}-${candles[candles.length - 1]?.time}`}
            source={{ html }}
            style={styles.webview}
            scrollEnabled={false}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="always"
          />
        )}
      </View>

      <ScrollView style={styles.marginScroll} contentContainerStyle={{ paddingBottom: 8 }}>
        <TraderMarginPanel
          modeColor={traderMode.color}
          wallet={wallet}
          preview={null}
          limitsPreview={limitsPreview}
          loading={limitsLoading}
          isOptions={isOptions}
        />
      </ScrollView>

      {onBuySell ? (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: stockexColors.green }]}
            onPress={() => onBuySell('BUY')}
          >
            <Text style={styles.actionText}>BUY</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: stockexColors.red }]}
            onPress={() => onBuySell('SELL')}
          >
            <Text style={styles.actionText}>SELL</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  hint: { color: stockexColors.textMuted, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  sym: { color: stockexColors.text, fontWeight: '700', fontSize: 15 },
  ltp: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  intervalRow: { flexDirection: 'row', gap: 6, flexShrink: 0, width: 150 },
  ivChip: {
    flex: 1,
    minHeight: 40,
    minWidth: 42,
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: stockexColors.border,
    backgroundColor: stockexColors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ivText: {
    color: stockexColors.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    includeFontPadding: false,
    textAlign: 'center',
  },
  ivTextOn: { color: '#fff' },
  chartWrap: { flex: 1, minHeight: 220, backgroundColor: '#111' },
  loader: { marginTop: 80 },
  webview: { flex: 1, backgroundColor: '#111' },
  marginScroll: { maxHeight: 240, paddingHorizontal: 12, paddingTop: 8 },
  actions: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: stockexColors.border,
  },
  actionBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
