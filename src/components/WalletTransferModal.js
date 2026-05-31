import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { walletTransfer, internalTransfer } from '../api/stockexClient';
import { stockexColors } from '../theme/stockexTheme';

const SUB_WALLETS = [
  { key: 'cryptoWallet', label: 'Crypto' },
  { key: 'forexWallet', label: 'Forex' },
  { key: 'mcxWallet', label: 'MCX' },
  { key: 'gamesWallet', label: 'Games' },
];

export default function WalletTransferModal({ visible, onClose, onSuccess, mode = 'sub' }) {
  const [source, setSource] = useState('cryptoWallet');
  const [target, setTarget] = useState('gamesWallet');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInternal = async (direction) => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      Alert.alert('Error', 'Enter a valid amount');
      return;
    }
    setLoading(true);
    try {
      await internalTransfer(direction, amt);
      Alert.alert('Success', 'Transfer completed');
      setAmount('');
      onSuccess?.();
      onClose();
    } catch (e) {
      Alert.alert('Transfer failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubTransfer = async () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      Alert.alert('Error', 'Enter a valid amount');
      return;
    }
    if (source === target) {
      Alert.alert('Error', 'Source and target must differ');
      return;
    }
    setLoading(true);
    try {
      await walletTransfer(source, target, amt);
      Alert.alert('Success', 'Transfer completed');
      setAmount('');
      onSuccess?.();
      onClose();
    } catch (e) {
      Alert.alert('Transfer failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Transfer Funds</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={stockexColors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.body}>
            {mode === 'main-nse' ? (
              <>
                <Text style={styles.hint}>Main Wallet ↔ NSE & BSE Trading Wallet</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Amount (₹)"
                  placeholderTextColor={stockexColors.textDim}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                />
                <TouchableOpacity
                  style={styles.primaryBtn}
                  disabled={loading}
                  onPress={() => handleInternal('toAccount')}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : (
                    <Text style={styles.primaryBtnText}>Main → NSE/BSE</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  disabled={loading}
                  onPress={() => handleInternal('toWallet')}
                >
                  <Text style={styles.secondaryBtnText}>NSE/BSE → Main</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.label}>From</Text>
                <View style={styles.chips}>
                  {SUB_WALLETS.map((w) => (
                    <TouchableOpacity
                      key={`s-${w.key}`}
                      style={[styles.chip, source === w.key && styles.chipActive]}
                      onPress={() => setSource(w.key)}
                    >
                      <Text style={[styles.chipText, source === w.key && styles.chipTextActive]}>
                        {w.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.label}>To</Text>
                <View style={styles.chips}>
                  {SUB_WALLETS.map((w) => (
                    <TouchableOpacity
                      key={`t-${w.key}`}
                      style={[styles.chip, target === w.key && styles.chipActive]}
                      onPress={() => setTarget(w.key)}
                    >
                      <Text style={[styles.chipText, target === w.key && styles.chipTextActive]}>
                        {w.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Amount (₹)"
                  placeholderTextColor={stockexColors.textDim}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                />
                <TouchableOpacity style={styles.primaryBtn} disabled={loading} onPress={handleSubTransfer}>
                  {loading ? <ActivityIndicator color="#fff" /> : (
                    <Text style={styles.primaryBtnText}>Transfer</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: stockexColors.bgCard,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
  },
  headerTitle: { color: stockexColors.text, fontSize: 18, fontWeight: '700' },
  body: { padding: 16 },
  hint: { color: stockexColors.textMuted, marginBottom: 12, fontSize: 13 },
  label: { color: stockexColors.textMuted, fontSize: 12, marginBottom: 8, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  chipActive: { backgroundColor: stockexColors.green, borderColor: stockexColors.green },
  chipText: { color: stockexColors.textMuted, fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  input: {
    backgroundColor: stockexColors.bgElevated,
    borderRadius: 10,
    padding: 14,
    color: stockexColors.text,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  primaryBtn: {
    backgroundColor: stockexColors.green,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700' },
  secondaryBtn: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  secondaryBtnText: { color: stockexColors.text, fontWeight: '600' },
});
