import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClient } from '../../context/ClientContext';
import WalletErrorBanner from '../../components/WalletErrorBanner';
import { fetchFundLedger, fetchFundRequests } from '../../api/stockexClient';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

export default function ClientWalletScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, balances, walletData, refreshing, refreshAll, walletError } = useClient();
  const [ledger, setLedger] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('transactions');
  const [loadingExtra, setLoadingExtra] = useState(false);

  const loadExtra = useCallback(async () => {
    setLoadingExtra(true);
    try {
      const [tx, req] = await Promise.all([fetchFundLedger(40), fetchFundRequests()]);
      setLedger(Array.isArray(tx) ? tx : tx?.entries || tx?.ledger || []);
      setRequests(Array.isArray(req) ? req : req?.requests || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingExtra(false);
    }
  }, []);

  useEffect(() => {
    loadExtra();
  }, [loadExtra]);

  const onRefresh = async () => {
    await refreshAll();
    await loadExtra();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing || loadingExtra} onRefresh={onRefresh} tintColor={stockexColors.green} />}
    >
      <Text style={styles.title}>Wallet{user?.isDemo ? ' (Demo)' : ''}</Text>

      <WalletErrorBanner error={walletError} onRetry={onRefresh} />

      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Main Wallet</Text>
        <Text style={styles.heroAmount}>{fmtInr(balances.main, { decimals: 2 })}</Text>
        {!user?.isDemo && (
          <Text style={styles.heroHint}>Contact admin for deposit / withdraw requests</Text>
        )}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Deposited</Text>
          <Text style={[styles.statVal, { color: stockexColors.green }]}>
            {fmtInr(walletData?.wallet?.totalDeposited || 0, { decimals: 0 })}
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Withdrawn</Text>
          <Text style={[styles.statVal, { color: stockexColors.red }]}>
            {fmtInr(walletData?.wallet?.totalWithdrawn || 0, { decimals: 0 })}
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Total P&L</Text>
          <Text style={styles.statVal}>{fmtInr(walletData?.wallet?.totalPnL || 0, { decimals: 0 })}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.referralBtn}
        onPress={() => navigation.getParent()?.navigate('Referral')}
      >
        <Ionicons name="gift-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.referralBtnText}>Refer Friends & Earn</Text>
      </TouchableOpacity>
      <Text style={styles.referralHint}>Share your link — jab friend join karega tab earnings yahan dikhegi</Text>

      <View style={styles.tabs}>
        {['transactions', 'requests'].map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'transactions' ? 'Transactions' : 'Fund Requests'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.listCard}>
        {loadingExtra ? (
          <ActivityIndicator color={stockexColors.green} style={{ marginVertical: 20 }} />
        ) : tab === 'transactions' ? (
          ledger.length === 0 ? (
            <Text style={styles.empty}>No transactions yet</Text>
          ) : (
            ledger.slice(0, 30).map((row, i) => (
              <View key={row._id || i} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowDesc} numberOfLines={2}>{row.description || row.reason || '—'}</Text>
                  <Text style={styles.rowDate}>{row.createdAt ? new Date(row.createdAt).toLocaleString('en-IN') : ''}</Text>
                </View>
                <Text style={[styles.rowAmt, row.type === 'CREDIT' ? styles.credit : styles.debit]}>
                  {row.type === 'CREDIT' ? '+' : '−'}{fmtInr(row.amount || 0, { decimals: 0 })}
                </Text>
              </View>
            ))
          )
        ) : requests.length === 0 ? (
          <Text style={styles.empty}>No fund requests</Text>
        ) : (
          requests.slice(0, 20).map((row, i) => (
            <View key={row._id || i} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowDesc}>{row.type} — {row.status}</Text>
                <Text style={styles.rowDate}>{row.createdAt ? new Date(row.createdAt).toLocaleString('en-IN') : ''}</Text>
              </View>
              <Text style={styles.rowAmt}>{fmtInr(row.amount || 0, { decimals: 0 })}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  title: { color: stockexColors.text, fontSize: 22, fontWeight: '800', marginBottom: 16 },
  hero: {
    backgroundColor: stockexColors.greenDark,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  heroAmount: { color: '#fff', fontSize: 30, fontWeight: '800', marginVertical: 6 },
  heroHint: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  stat: {
    flex: 1,
    backgroundColor: stockexColors.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  statLabel: { color: stockexColors.textMuted, fontSize: 11, marginBottom: 4 },
  statVal: { color: stockexColors.text, fontWeight: '700', fontSize: 14 },
  referralBtn: {
    backgroundColor: stockexColors.purple,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 6,
  },
  referralBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  referralHint: {
    color: stockexColors.textDim,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
  },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  tabActive: { backgroundColor: `${stockexColors.green}33` },
  tabText: { color: stockexColors.textMuted, fontSize: 13 },
  tabTextActive: { color: stockexColors.green, fontWeight: '700' },
  listCard: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  rowDesc: { color: stockexColors.text, fontSize: 13 },
  rowDate: { color: stockexColors.textDim, fontSize: 11, marginTop: 2 },
  rowAmt: { fontWeight: '700', fontSize: 14 },
  credit: { color: stockexColors.green },
  debit: { color: stockexColors.red },
  empty: { color: stockexColors.textMuted, textAlign: 'center', padding: 24 },
});
