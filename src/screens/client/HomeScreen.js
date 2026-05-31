import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClient } from '../../context/ClientContext';
import WalletErrorBanner from '../../components/WalletErrorBanner';
import { MarketNewsCard, QuickStatsCard, EconomicCalendarCard } from '../../components/home/HomeDashboardSections';
import { fetchTradeHistory } from '../../api/stockexClient';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function computePnLStats(trades) {
  const closedTrades = trades.filter((t) => t.status === 'CLOSED');
  const todayStr = new Date().toDateString();

  const todayTrades = closedTrades.filter(
    (t) => t.exitTime && new Date(t.exitTime).toDateString() === todayStr
  );
  const todayPnL = todayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weeklyPnL = closedTrades
    .filter((t) => t.exitTime && new Date(t.exitTime) >= weekStart)
    .reduce((sum, t) => sum + (t.pnl || 0), 0);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const monthlyPnL = closedTrades
    .filter((t) => t.exitTime && new Date(t.exitTime) >= monthStart)
    .reduce((sum, t) => sum + (t.pnl || 0), 0);

  return { todayPnL, weeklyPnL, monthlyPnL };
}

function PnLStatCard({ label, value, colors, badge }) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.bg }]}>
      {badge ? (
        <View style={styles.statBadge}>
          <Text style={styles.statBadgeText}>{badge}</Text>
        </View>
      ) : null}
      <View style={styles.statIconWrap}>
        <Ionicons name={colors.icon} size={18} color="#fff" />
      </View>
      <Text style={styles.statCardLabel}>{label}</Text>
      <Text style={[styles.statCardValue, value < 0 && { color: '#fecaca' }]}>
        {value >= 0 ? '+' : ''}{fmtInr(value, { decimals: 0 })}
      </Text>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, balances, refreshing, refreshAll, walletError } = useClient();
  const [trades, setTrades] = useState([]);
  const [tradesLoading, setTradesLoading] = useState(true);

  const loadTrades = useCallback(async () => {
    try {
      const data = await fetchTradeHistory(100);
      setTrades(Array.isArray(data) ? data : []);
    } catch {
      setTrades([]);
    } finally {
      setTradesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const handleRefresh = useCallback(async () => {
    setTradesLoading(true);
    await Promise.all([refreshAll(), loadTrades()]);
  }, [refreshAll, loadTrades]);

  const { todayPnL, weeklyPnL, monthlyPnL } = useMemo(() => computePnLStats(trades), [trades]);

  const openTrader = () => {
    navigation.getParent()?.navigate('TraderRoom', { mode: 'nse' });
  };

  const quickLinks = [
    { label: 'Market & Wallets', icon: 'grid', action: () => navigation.navigate('Market'), color: stockexColors.green },
    { label: 'Refer & Earn', icon: 'gift', action: () => navigation.getParent()?.navigate('Referral'), color: stockexColors.purple },
    { label: 'Trader Room', icon: 'bar-chart', action: openTrader, color: stockexColors.blue },
    { label: 'Games', icon: 'game-controller', action: () => navigation.navigate('Games'), color: stockexColors.purple },
    { label: 'Wallet', icon: 'wallet', action: () => navigation.navigate('Wallet'), color: stockexColors.cyan },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }}
      refreshControl={
        <RefreshControl refreshing={refreshing || tradesLoading} onRefresh={handleRefresh} tintColor={stockexColors.green} />
      }
    >
      <View style={styles.topRow}>
        <Image source={require('../../../assets/stockexlogoenhanced.png')} style={styles.logo} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={styles.greet}>{getGreeting()}, {user?.fullName || user?.username || 'Client'} 👋</Text>
          <Text style={styles.subGreet}>Here's your trading overview</Text>
        </View>
      </View>

      <WalletErrorBanner error={walletError} onRetry={handleRefresh} />

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.mainWalletCard]}>
          <View style={styles.statIconWrap}>
            <Ionicons name="wallet-outline" size={18} color="#fff" />
          </View>
          <Text style={styles.statCardLabel}>Main Wallet</Text>
          <Text style={styles.statCardValue}>{fmtInr(balances.main, { decimals: 2 })}</Text>
        </View>

        <PnLStatCard
          label="Today's P&L"
          value={todayPnL}
          colors={{ bg: '#059669', icon: 'trending-up' }}
          badge="Today"
        />
        <PnLStatCard
          label="Weekly P&L"
          value={weeklyPnL}
          colors={{ bg: '#2563eb', icon: 'calendar-outline' }}
          badge="7 Days"
        />
        <PnLStatCard
          label="Monthly P&L"
          value={monthlyPnL}
          colors={{ bg: '#d97706', icon: 'pie-chart-outline' }}
          badge="30 Days"
        />
      </View>

      <Text style={styles.sectionTitle}>Quick Access</Text>
      <View style={styles.grid}>
        {quickLinks.map((item) => (
          <TouchableOpacity key={item.label} style={styles.gridItem} onPress={item.action}>
            <View style={[styles.gridIcon, { backgroundColor: `${item.color}22` }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <Text style={styles.gridLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <MarketNewsCard />
      <QuickStatsCard trades={trades} />
      <EconomicCalendarCard />

      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Wallet Summary</Text>
        {[
          ['MCX', balances.mcx, stockexColors.yellow],
          ['Crypto', balances.crypto, stockexColors.orange],
          ['Forex', balances.forex, stockexColors.cyan],
          ['Games', balances.games, stockexColors.purple],
        ].map(([label, val, color]) => (
          <View key={label} style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color }]}>{label}</Text>
            <Text style={styles.summaryVal}>{fmtInr(val, { decimals: 0 })}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg, paddingHorizontal: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  logo: { width: 48, height: 48 },
  greet: { color: stockexColors.text, fontSize: 18, fontWeight: '700' },
  subGreet: { color: stockexColors.textMuted, fontSize: 13, marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: {
    width: '47%',
    borderRadius: 14,
    padding: 14,
    minHeight: 110,
    position: 'relative',
    overflow: 'hidden',
  },
  mainWalletCard: { backgroundColor: '#2563eb' },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statCardLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  statCardValue: { color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 },
  statBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statBadgeText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  sectionTitle: { color: stockexColors.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  gridItem: {
    width: '47%',
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  gridIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  gridLabel: { color: stockexColors.text, fontWeight: '600', fontSize: 14 },
  summaryCard: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  summaryLabel: { fontWeight: '600', fontSize: 14 },
  summaryVal: { color: stockexColors.text, fontWeight: '700' },
});
