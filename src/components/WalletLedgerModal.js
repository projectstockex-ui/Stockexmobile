import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  fetchFundLedger,
  fetchGamesWalletLedger,
  fetchSubwalletTransferLedger,
} from '../api/stockexClient';
import { stockexColors, fmtInr } from '../theme/stockexTheme';

/**
 * ledgerKind: 'fund' | 'subwallet' | 'games-activity'
 * subwalletKey: crypto | forex | mcx | games | trading (for subwallet kind)
 */
export default function WalletLedgerModal({ visible, onClose, title, ledgerKind, subwalletKey }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!visible) return;
    setLoading(true);
    try {
      let data = [];
      if (ledgerKind === 'fund') {
        data = await fetchFundLedger(50);
      } else if (ledgerKind === 'games-activity') {
        data = await fetchGamesWalletLedger(50);
      } else if (ledgerKind === 'subwallet' && subwalletKey) {
        data = await fetchSubwalletTransferLedger(subwalletKey, 50);
      }
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('[WalletLedger]', e.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [visible, ledgerKind, subwalletKey]);

  useEffect(() => {
    load();
  }, [load]);

  const renderRow = ({ item, index }) => {
    const amt = Number(item.amount || item.value || 0);
    const isCredit =
      item.type === 'CREDIT' ||
      item.direction === 'IN' ||
      item.entryType === 'CREDIT' ||
      amt > 0;
    const desc =
      item.description ||
      item.reason ||
      item.note ||
      item.gameName ||
      item.gameId ||
      '—';

    return (
      <View style={styles.row} key={item._id || index}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowDesc} numberOfLines={2}>
            {desc}
          </Text>
          <Text style={styles.rowDate}>
            {item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : ''}
          </Text>
        </View>
        <Text style={[styles.rowAmt, isCredit ? styles.credit : styles.debit]}>
          {isCredit ? '+' : '−'}
          {fmtInr(Math.abs(amt), { decimals: 0 })}
        </Text>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{title || 'Ledger'}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={stockexColors.text} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color={stockexColors.green} style={{ marginVertical: 40 }} />
          ) : (
            <FlatList
              data={rows}
              keyExtractor={(item, i) => String(item._id || item.id || i)}
              renderItem={renderRow}
              ListEmptyComponent={
                <Text style={styles.empty}>No ledger entries</Text>
              }
              style={{ maxHeight: 420 }}
            />
          )}

          <TouchableOpacity style={styles.refreshBtn} onPress={load}>
            <Ionicons name="refresh" size={16} color={stockexColors.text} />
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: stockexColors.bgCard,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: { color: stockexColors.text, fontSize: 18, fontWeight: '700' },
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
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    marginTop: 8,
  },
  refreshText: { color: stockexColors.text, fontWeight: '600' },
});
