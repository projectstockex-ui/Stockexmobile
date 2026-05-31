import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ReferAndEarnSection from '../../components/referral/ReferAndEarnSection';
import { fetchReferralAmounts, fetchReferralStats } from '../../api/stockexClient';
import { stockexColors } from '../../theme/stockexTheme';

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusStyle(status) {
  if (status === 'ACTIVE') return { bg: 'rgba(34,197,94,0.2)', text: stockexColors.green };
  if (status === 'COMPLETED') return { bg: 'rgba(59,130,246,0.2)', text: stockexColors.blue };
  return { bg: 'rgba(234,179,8,0.2)', text: stockexColors.yellow };
}

export default function ReferralScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [referralData, setReferralData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [amounts, referralStats] = await Promise.all([
        fetchReferralAmounts(),
        fetchReferralStats().catch(() => null),
      ]);
      setReferralData(amounts);
      setStats(referralStats);
    } catch (e) {
      setError(e.message || 'Failed to load referral data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalReferrals = referralData?.totalReferrals ?? stats?.totalReferrals ?? 0;
  const totalEarnings = referralData?.totalEarnings ?? stats?.totalEarnings ?? 0;
  const activeCount =
    referralData?.referralAmounts?.filter((r) => r.status === 'ACTIVE').length ??
    stats?.activeReferrals ??
    0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={stockexColors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share and Earn</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={stockexColors.purple}
          />
        }
      >
        <ReferAndEarnSection />

        {loading && !referralData ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={stockexColors.purple} />
            <Text style={styles.loadingText}>Loading earnings...</Text>
          </View>
        ) : error && !referralData ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => loadData()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Your Referral Earnings</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Referrals</Text>
                <Text style={styles.summaryVal}>{totalReferrals}</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Earnings</Text>
                <Text style={[styles.summaryVal, { color: stockexColors.green }]}>
                  {totalEarnings.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Active</Text>
                <Text style={[styles.summaryVal, { color: stockexColors.purple }]}>{activeCount}</Text>
              </View>
            </View>

            {referralData?.referralAmounts?.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="people-outline" size={40} color={stockexColors.textDim} />
                <Text style={styles.emptyTitle}>Abhi koi referral nahi</Text>
                <Text style={styles.emptyHint}>
                  Upar se apna link ya code share karo. Jab friend signup karega aur khelega, yahan earnings dikhengi.
                </Text>
              </View>
            ) : (
              referralData?.referralAmounts?.map((referral) => {
                const st = statusStyle(referral.status);
                return (
                  <View key={referral.id} style={styles.referralCard}>
                    <View style={styles.referralHeader}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.referralUsers}>
                          <Text style={styles.referrerName}>{referral.referrer?.username}</Text>
                          <Text style={styles.arrow}>→</Text>
                          <Text style={styles.referredName}>{referral.referredUser?.username}</Text>
                          <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                            <Text style={[styles.statusText, { color: st.text }]}>{referral.status}</Text>
                          </View>
                        </View>
                        <Text style={styles.phone}>{referral.referredUser?.phone || '—'}</Text>
                      </View>
                      <View style={styles.earningsCol}>
                        <Text style={styles.earningsVal}>
                          {(referral.earnings || 0).toLocaleString('en-IN')}
                        </Text>
                        <Text style={styles.earningsLabel}>Earnings</Text>
                      </View>
                    </View>

                    {referral.earningsByGame && Object.keys(referral.earningsByGame).length > 0 && (
                      <View style={styles.gameSection}>
                        {Object.entries(referral.earningsByGame).map(([gameName, gameData]) => (
                          <View key={gameName} style={styles.gameBlock}>
                            <View style={styles.gameRow}>
                              <Text style={styles.gameName}>{gameName}</Text>
                              <Text style={styles.gameTotal}>
                                {gameData.totalAmount.toLocaleString('en-IN')}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}

                    <Text style={styles.joinDate}>Referred on: {formatDate(referral.createdAt)}</Text>
                  </View>
                );
              })
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  backBtn: { padding: 8 },
  headerTitle: { color: stockexColors.text, fontSize: 18, fontWeight: '700' },
  loadingBox: { alignItems: 'center', paddingVertical: 24 },
  loadingText: { color: stockexColors.textMuted, marginTop: 8 },
  errorBox: { alignItems: 'center', paddingVertical: 20 },
  errorText: { color: stockexColors.red, marginBottom: 10 },
  retryBtn: { backgroundColor: stockexColors.purple, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
  sectionTitle: { color: stockexColors.text, fontSize: 16, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  summaryRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  summaryCard: {
    flex: 1,
    backgroundColor: stockexColors.bgCard,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  summaryLabel: { color: stockexColors.textMuted, fontSize: 11, marginBottom: 4 },
  summaryVal: { color: stockexColors.text, fontSize: 18, fontWeight: '800' },
  empty: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 16 },
  emptyTitle: { color: stockexColors.text, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptyHint: { color: stockexColors.textDim, fontSize: 13, marginTop: 8, textAlign: 'center', lineHeight: 19 },
  referralCard: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  referralHeader: { flexDirection: 'row', marginBottom: 8 },
  referralUsers: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginBottom: 4 },
  referrerName: { color: stockexColors.purple, fontWeight: '600', fontSize: 13 },
  arrow: { color: stockexColors.textMuted },
  referredName: { color: stockexColors.green, fontWeight: '600', fontSize: 13 },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 4 },
  statusText: { fontSize: 10, fontWeight: '700' },
  phone: { color: stockexColors.textMuted, fontSize: 12 },
  earningsCol: { alignItems: 'flex-end' },
  earningsVal: { color: stockexColors.green, fontSize: 18, fontWeight: '800' },
  earningsLabel: { color: stockexColors.textMuted, fontSize: 10 },
  gameSection: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: stockexColors.border },
  gameBlock: { backgroundColor: stockexColors.bgElevated, borderRadius: 8, padding: 8, marginBottom: 4 },
  gameRow: { flexDirection: 'row', justifyContent: 'space-between' },
  gameName: { color: stockexColors.cyan, fontWeight: '600', fontSize: 13 },
  gameTotal: { color: stockexColors.green, fontWeight: '700', fontSize: 13 },
  joinDate: { color: stockexColors.textDim, fontSize: 11, marginTop: 8 },
});
