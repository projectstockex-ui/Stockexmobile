import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { stockexColors } from '../theme/stockexTheme';
import { API_BASE_URL } from '../config';

export default function WalletErrorBanner({ error, onRetry, showApiHint = true }) {
  if (!error) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name="warning" size={20} color="#fbbf24" />
      <View style={styles.textBlock}>
        <Text style={styles.title}>Could not load balances</Text>
        <Text style={styles.msg}>{error}</Text>
        {showApiHint ? <Text style={styles.hint}>API: {API_BASE_URL}</Text> : null}
      </View>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry} style={styles.retry}>
          <Ionicons name="refresh" size={18} color="#fff" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#422006',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#854d0e',
  },
  textBlock: { flex: 1 },
  title: { color: '#fde68a', fontWeight: '700', fontSize: 13, marginBottom: 2 },
  msg: { color: '#fef3c7', fontSize: 12, lineHeight: 17 },
  hint: { color: '#fcd34d', fontSize: 10, marginTop: 4 },
  retry: {
    backgroundColor: '#854d0e',
    borderRadius: 8,
    padding: 8,
  },
});
