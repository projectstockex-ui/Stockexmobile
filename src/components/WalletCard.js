import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { stockexColors, fmtInr } from '../theme/stockexTheme';

export default function WalletCard({
  title,
  subtitle,
  balance,
  available,
  color = stockexColors.green,
  icon = 'wallet',
  onTrade,
  onTransfer,
  onLedger,
  tradeLabel = 'Trade',
}) {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: `${color}22` }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <Text style={[styles.balance, { color }]}>{fmtInr(balance, { decimals: 2 })}</Text>
      {available != null && (
        <Text style={styles.available}>Available: {fmtInr(available, { decimals: 2 })}</Text>
      )}
      <View style={styles.actions}>
        {onTrade ? (
          <TouchableOpacity style={[styles.btn, { backgroundColor: color }]} onPress={onTrade}>
            <Text style={styles.btnText}>{tradeLabel}</Text>
          </TouchableOpacity>
        ) : null}
        {onTransfer ? (
          <TouchableOpacity style={styles.btnOutline} onPress={onTransfer}>
            <Ionicons name="swap-horizontal" size={16} color={stockexColors.purple} />
            <Text style={styles.btnOutlineText}>Transfer</Text>
          </TouchableOpacity>
        ) : null}
        {onLedger ? (
          <TouchableOpacity style={styles.btnOutline} onPress={onLedger}>
            <Ionicons name="receipt-outline" size={16} color={stockexColors.textMuted} />
            <Text style={[styles.btnOutlineText, { color: stockexColors.textMuted }]}>Ledger</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleBlock: { flex: 1 },
  title: { color: stockexColors.text, fontSize: 16, fontWeight: '700' },
  subtitle: { color: stockexColors.textMuted, fontSize: 12, marginTop: 2 },
  balance: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  available: { color: stockexColors.textMuted, fontSize: 12, marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 90,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  btnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  btnOutlineText: { color: stockexColors.purple, fontWeight: '600', fontSize: 14 },
});
