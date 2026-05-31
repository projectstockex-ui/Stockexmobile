import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useMarketData } from '../../context/MarketDataContext';
import SegmentTabBar from '../../components/trader/SegmentTabBar';
import { stockexColors } from '../../theme/stockexTheme';
import { TRADER_MODES } from '../../constants/traderModes';
import {
  TRADER_SEGMENT_TABS,
  getDefaultSegmentForMode,
  loadTraderInstruments,
} from '../../constants/traderInstruments';

export default function TraderQuotesTab({ mode, onSelectInstrument }) {
  const { getLtp } = useMarketData();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSegment, setActiveSegment] = useState(() => getDefaultSegmentForMode(mode));
  const traderMode = TRADER_MODES[mode?.toUpperCase()] || TRADER_MODES.NSE;
  const segmentTabs = TRADER_SEGMENT_TABS[mode?.toLowerCase()] || TRADER_SEGMENT_TABS.nse;

  useEffect(() => {
    setActiveSegment(getDefaultSegmentForMode(mode));
  }, [mode]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadTraderInstruments(mode, activeSegment, search);
      setItems(data);
    } catch (e) {
      console.error('[Quotes]', e.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [mode, activeSegment, search]);

  useEffect(() => {
    const timer = setTimeout(load, search.trim() ? 200 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  return (
    <View style={styles.container}>
      <SegmentTabBar
        tabs={segmentTabs}
        activeId={activeSegment}
        onChange={setActiveSegment}
        accentColor={traderMode.color}
      />

      <TextInput
        style={styles.search}
        placeholder="Search instruments..."
        placeholderTextColor={stockexColors.textDim}
        value={search}
        onChangeText={setSearch}
      />

      {loading && items.length === 0 ? (
        <ActivityIndicator color={traderMode.color} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, idx) =>
            String(item.token || item.pair || item._id || item.symbol || idx)
          }
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={traderMode.color} />
          }
          renderItem={({ item }) => {
            const live = getLtp(item);
            const ltp = live ?? (item.ltp != null ? Number(item.ltp) : null);
            return (
              <TouchableOpacity style={styles.row} onPress={() => onSelectInstrument(item)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.symbol}>{item.tradingSymbol || item.symbol}</Text>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name || item.exchange}
                  </Text>
                </View>
                <Text style={[styles.ltp, { color: traderMode.color }]}>
                  {ltp != null ? ltp.toFixed(2) : '—'}
                </Text>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={<Text style={styles.empty}>No instruments</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  search: {
    margin: 12,
    backgroundColor: stockexColors.bgCard,
    borderRadius: 10,
    padding: 12,
    color: stockexColors.text,
    borderWidth: 1,
    borderColor: stockexColors.border,
    minHeight: 46,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  symbol: { color: stockexColors.text, fontWeight: '700', fontSize: 15 },
  name: { color: stockexColors.textMuted, fontSize: 12, marginTop: 2 },
  ltp: { fontWeight: '700', fontSize: 15 },
  empty: { color: stockexColors.textMuted, textAlign: 'center', marginTop: 40 },
});
