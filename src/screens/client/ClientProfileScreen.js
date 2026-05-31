import React from 'react';
import { CommonActions } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClient } from '../../context/ClientContext';
import { logoutUser } from '../../api/stockexClient';
import ReferAndEarnSection from '../../components/referral/ReferAndEarnSection';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

export default function ClientProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, balances, refreshAll } = useClient();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
          let nav = navigation;
          while (nav.getParent()) nav = nav.getParent();
          nav.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Auth' }],
            })
          );
        },
      },
    ]);
  };

  const rows = [
    { label: 'Email', value: user?.email },
    { label: 'Username', value: user?.username },
    { label: 'Admin Code', value: user?.adminCode || user?.parentAdmin?.adminCode },
    { label: 'Phone', value: user?.phone },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40, paddingHorizontal: 16 }}
    >
      <View style={styles.avatar}>
        <Ionicons name="person" size={40} color={stockexColors.green} />
      </View>
      <Text style={styles.name}>{user?.fullName || user?.username}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Balances</Text>
        <Text style={styles.balanceLine}>Main: {fmtInr(balances.main, { decimals: 0 })}</Text>
        <Text style={styles.balanceLine}>NSE/BSE: {fmtInr(balances.nseBse, { decimals: 0 })}</Text>
        <Text style={styles.balanceLine}>Games: {fmtInr(balances.games, { decimals: 0 })}</Text>
      </View>

      <View style={styles.card}>
        {rows.map((r) => (
          <View key={r.label} style={styles.row}>
            <Text style={styles.rowLabel}>{r.label}</Text>
            <Text style={styles.rowVal}>{r.value || '—'}</Text>
          </View>
        ))}
      </View>

      <ReferAndEarnSection
        compact
        onViewEarnings={() => navigation.getParent()?.navigate('Referral')}
      />

      <TouchableOpacity style={styles.openReferralBtn} onPress={() => navigation.getParent()?.navigate('Referral')}>
        <Ionicons name="open-outline" size={18} color={stockexColors.purple} />
        <Text style={styles.openReferralText}>Open full Share & Earn page</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.refreshBtn} onPress={refreshAll}>
        <Ionicons name="refresh" size={18} color={stockexColors.text} />
        <Text style={styles.refreshText}>Refresh data</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: stockexColors.bgCard,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: stockexColors.green,
  },
  name: { color: stockexColors.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  email: { color: stockexColors.textMuted, textAlign: 'center', marginBottom: 20 },
  card: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  cardTitle: { color: stockexColors.text, fontWeight: '700', marginBottom: 10 },
  balanceLine: { color: stockexColors.textMuted, fontSize: 14, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  rowLabel: { color: stockexColors.textMuted, fontSize: 13 },
  rowVal: { color: stockexColors.text, fontWeight: '600', fontSize: 13, maxWidth: '60%' },
  openReferralBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginBottom: 8,
  },
  openReferralText: { color: stockexColors.purple, fontWeight: '600', fontSize: 13 },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  refreshText: { color: stockexColors.text, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: stockexColors.red,
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  logoutText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
