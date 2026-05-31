import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { fetchOpenPositions, fetchTradeHistory, closePosition } from '../../api/stockexClient';
import SegmentTabBar from '../../components/trader/SegmentTabBar';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';
import { TRADER_MODES } from '../../constants/traderModes';

export default function TraderPortfolioTab({ mode }) {
  const [tab, setTab] = useState('open');
  const [open, setOpen] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pos, hist] = await Promise.all([
        fetchOpenPositions(),
        fetchTradeHistory(40),
      ]);
      setOpen(Array.isArray(pos) ? pos : pos?.positions || pos?.trades || []);
      setHistory(Array.isArray(hist) ? hist : hist?.trades || hist?.history || []);
    } catch (e) {
      console.error('[Portfolio]', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [load]);

  const handleClose = (position) => {
    Alert.alert('Close position', `Close ${position.symbol || position.tradingSymbol}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Close',
        style: 'destructive',
        onPress: async () => {
          try {
            await closePosition(position._id || position.id);
            load();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const data = tab === 'open' ? open : history;
  const traderMode = TRADER_MODES[mode?.toUpperCase()] || TRADER_MODES.NSE;
  const portfolioTabs = [
    { id: 'open', label: `Open (${open.length})` },
    { id: 'history', label: 'History' },
  ];

  return (
    <View style={styles.container}>
      <SegmentTabBar
        tabs={portfolioTabs}
        activeId={tab}
        onChange={setTab}
        accentColor={traderMode.color}
      />
      {loading && data.length === 0 ? (
        <ActivityIndicator color={stockexColors.green} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item, i) => String(item._id || item.id || i)}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={stockexColors.green} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.symbol}>{item.symbol || item.tradingSymbol}</Text>
                <Text style={[styles.side, item.side === 'BUY' ? styles.buy : styles.sell]}>{item.side}</Text>
              </View>
              <Text style={styles.meta}>
                Qty: {item.quantity} · {item.status || 'OPEN'}
              </Text>
              {item.pnl != null && (
                <Text style={[styles.pnl, item.pnl >= 0 ? styles.pos : styles.neg]}>
                  P&L: {fmtInr(item.pnl, { decimals: 2 })}
                </Text>
              )}
              {tab === 'open' && (
                <TouchableOpacity style={styles.closeBtn} onPress={() => handleClose(item)}>
                  <Text style={styles.closeBtnText}>Square Off</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No {tab === 'open' ? 'open positions' : 'history'}</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  card: {
    marginHorizontal: 12,
    marginBottom: 10,
    backgroundColor: stockexColors.bgCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  symbol: { color: stockexColors.text, fontWeight: '700', fontSize: 16 },
  side: { fontWeight: '800', fontSize: 13 },
  buy: { color: stockexColors.green },
  sell: { color: stockexColors.red },
  meta: { color: stockexColors.textMuted, fontSize: 12, marginTop: 6 },
  pnl: { marginTop: 6, fontWeight: '700' },
  pos: { color: stockexColors.green },
  neg: { color: stockexColors.red },
  closeBtn: {
    marginTop: 10,
    backgroundColor: stockexColors.red,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeBtnText: { color: '#fff', fontWeight: '700' },
  empty: { color: stockexColors.textMuted, textAlign: 'center', marginTop: 40 },
});
