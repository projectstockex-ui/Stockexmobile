import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MARKET_NEWS, ECONOMIC_EVENTS, IMPACT_COLORS } from '../../constants/homeDashboardData';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: stockexColors.border,
    marginBottom: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: stockexColors.text, fontSize: 16, fontWeight: '700' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(34,197,94,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: stockexColors.green },
  liveText: { color: stockexColors.green, fontSize: 11, fontWeight: '600' },
  meta: { color: stockexColors.textDim, fontSize: 11 },
});

export function MarketNewsCard() {
  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.header}>
        <View style={cardStyles.titleRow}>
          <Ionicons name="newspaper-outline" size={18} color={stockexColors.blue} />
          <Text style={cardStyles.title}>Market News</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={cardStyles.meta}>{MARKET_NEWS.length} articles today</Text>
          <View style={cardStyles.badge}>
            <View style={cardStyles.liveDot} />
            <Text style={cardStyles.liveText}>Live</Text>
          </View>
        </View>
      </View>

      {MARKET_NEWS.map((item) => (
        <View key={item.id} style={styles.newsRow}>
          <View style={[styles.impactBar, { backgroundColor: IMPACT_COLORS[item.impact] || IMPACT_COLORS.low }]} />
          <View style={styles.newsBody}>
            <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.newsMeta}>{item.source} • {item.time}</Text>
          </View>
          <Ionicons name="open-outline" size={14} color={stockexColors.textDim} />
        </View>
      ))}
    </View>
  );
}

export function QuickStatsCard({ trades = [] }) {
  const closedTrades = trades.filter((t) => t.status === 'CLOSED');
  const totalTrades = closedTrades.length;
  const winningTrades = closedTrades.filter((t) => (t.pnl || 0) > 0).length;
  const winRate = totalTrades > 0 ? Math.round((winningTrades / totalTrades) * 100) : 0;

  const totalProfit = closedTrades.reduce((sum, t) => sum + Math.max(0, t.pnl || 0), 0);
  const totalLoss = closedTrades.reduce((sum, t) => sum + Math.abs(Math.min(0, t.pnl || 0)), 0);
  const avgProfit = winningTrades > 0 ? totalProfit / winningTrades : 0;
  const avgLoss = totalTrades - winningTrades > 0 ? totalLoss / (totalTrades - winningTrades) : 0;

  const rows = [
    { label: 'Total Trades', value: String(totalTrades), color: stockexColors.text },
    { label: 'Win Rate', value: `${winRate}%`, color: winRate >= 50 ? stockexColors.green : stockexColors.red },
    { label: 'Avg. Profit', value: `+${fmtInr(avgProfit, { decimals: 0 })}`, color: stockexColors.green },
    { label: 'Avg. Loss', value: fmtInr(avgLoss, { decimals: 0 }), color: stockexColors.red },
  ];

  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.titleRow}>
        <Ionicons name="bar-chart-outline" size={18} color={stockexColors.green} />
        <Text style={cardStyles.title}>Quick Stats</Text>
      </View>

      <View style={{ marginTop: 14, gap: 12 }}>
        {rows.map((row) => (
          <View key={row.label} style={styles.statRow}>
            <Text style={styles.statLabel}>{row.label}</Text>
            <Text style={[styles.statValue, { color: row.color }]}>{row.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function EconomicCalendarCard() {
  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.header}>
        <View style={cardStyles.titleRow}>
          <Ionicons name="globe-outline" size={18} color={stockexColors.purple} />
          <Text style={cardStyles.title}>Economic Calendar</Text>
        </View>
        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeText}>{dateLabel}</Text>
        </View>
      </View>

      <Text style={cardStyles.meta}>{ECONOMIC_EVENTS.length} events today</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.col, styles.colTime]}>Time</Text>
        <Text style={[styles.col, styles.colCur]}>Cur</Text>
        <Text style={[styles.col, styles.colEvent]}>Event</Text>
        <Text style={[styles.col, styles.colForecast]}>Forecast</Text>
      </View>

      {ECONOMIC_EVENTS.map((event) => (
        <View key={event.id} style={styles.eventRow}>
          <Text style={[styles.col, styles.colTime, styles.eventTime]}>{event.time}</Text>
          <Text style={[styles.col, styles.colCur, styles.eventCur]}>{event.currency}</Text>
          <Text style={[styles.col, styles.colEvent, styles.eventName]} numberOfLines={1}>{event.event}</Text>
          <Text style={[styles.col, styles.colForecast, styles.eventForecast]}>{event.forecast}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  newsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  impactBar: { width: 3, borderRadius: 2, minHeight: 40 },
  newsBody: { flex: 1 },
  newsTitle: { color: stockexColors.text, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  newsMeta: { color: stockexColors.textDim, fontSize: 11, marginTop: 4 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { color: stockexColors.textMuted, fontSize: 14 },
  statValue: { fontSize: 14, fontWeight: '700' },
  dateBadge: {
    backgroundColor: 'rgba(168,85,247,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateBadgeText: { color: stockexColors.purple, fontSize: 11, fontWeight: '600' },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  col: { color: stockexColors.textDim, fontSize: 11 },
  colTime: { width: '14%' },
  colCur: { width: '12%' },
  colEvent: { flex: 1 },
  colForecast: { width: '18%', textAlign: 'right' },
  eventTime: { color: stockexColors.textMuted },
  eventCur: { color: stockexColors.text, fontWeight: '700' },
  eventName: { color: stockexColors.text, fontSize: 12 },
  eventForecast: { color: stockexColors.textMuted, textAlign: 'right' },
});
