import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useClient } from '../../context/ClientContext';
import { generateReferralCode } from '../../api/stockexClient';
import { persistUserSession } from '../../utils/userAuthApi';
import {
  buildReferralSignupLink,
  REFERRAL_HOW_IT_WORKS,
  REFERRAL_RULES,
} from '../../utils/referralHelpers';
import { stockexColors } from '../../theme/stockexTheme';

export default function ReferAndEarnSection({ compact = false, onViewEarnings }) {
  const { user, setUser } = useClient();
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(null);

  const code = user?.referralCode;
  const link = buildReferralSignupLink(code);

  const flashCopied = (key) => {
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const data = await generateReferralCode();
      const referralCode = data?.referralCode;
      if (!referralCode) throw new Error('No referral code returned');
      const updated = { ...user, referralCode };
      setUser(updated);
      await persistUserSession(updated);
      Alert.alert('Success', 'Referral code ready! Share it with friends to start earning.');
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to generate referral code');
    } finally {
      setGenerating(false);
    }
  };

  const copyText = async (text, key, label) => {
    if (!text) return;
    await Clipboard.setStringAsync(text);
    flashCopied(key);
    if (compact) Alert.alert('Copied!', `${label} copied to clipboard`);
  };

  const shareReferral = useCallback(async () => {
    if (!code) return;
    try {
      await Share.share({
        message: `Join me on Stockex!\n\nUse my referral code: ${code}\nOr sign up here: ${link}\n\nStart trading & games today!`,
      });
    } catch {
      /* cancelled */
    }
  }, [code, link]);

  if (!code) {
    return (
      <View style={[styles.card, compact && styles.cardCompact]}>
        <View style={styles.iconCircle}>
          <Ionicons name="gift-outline" size={compact ? 28 : 36} color={stockexColors.purple} />
        </View>
        <Text style={styles.title}>Refer Friends & Earn</Text>
        <Text style={styles.subtitle}>
          Generate your unique referral code, share it with friends, and earn when they join and play.
        </Text>
        <TouchableOpacity
          style={[styles.primaryBtn, generating && styles.btnDisabled]}
          onPress={handleGenerate}
          disabled={generating}
        >
          {generating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="sparkles" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Generate Referral Code</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.headerRow}>
        <View style={styles.iconBox}>
          <Ionicons name="share-social" size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{compact ? 'Refer & Earn' : 'Share and Earn'}</Text>
          <Text style={styles.subtitle}>Share link or code — friend signup par reward milega</Text>
        </View>
      </View>

      {!compact && (
        <View style={styles.rulesBox}>
          <Text style={styles.rulesTitle}>Rules</Text>
          {REFERRAL_RULES.map((rule, i) => (
            <View key={i} style={styles.ruleRow}>
              <Text style={styles.ruleNum}>{i + 1}.</Text>
              <Text style={styles.ruleText}>{rule}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>Referral Link</Text>
        <Text style={styles.linkText} selectable numberOfLines={compact ? 2 : 4}>
          {link}
        </Text>
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => copyText(link, 'link', 'Referral link')}
          >
            <Ionicons
              name={copied === 'link' ? 'checkmark' : 'link-outline'}
              size={16}
              color={copied === 'link' ? stockexColors.green : stockexColors.text}
            />
            <Text style={styles.secondaryBtnText}>{copied === 'link' ? 'Copied!' : 'Copy Link'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtnSmall} onPress={shareReferral}>
            <Ionicons name="share-outline" size={16} color="#fff" />
            <Text style={styles.primaryBtnText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>Referral Code</Text>
        <Text style={styles.codeText}>{code}</Text>
        <TouchableOpacity
          style={[styles.secondaryBtn, { alignSelf: 'flex-start' }]}
          onPress={() => copyText(code, 'code', 'Referral code')}
        >
          <Ionicons
            name={copied === 'code' ? 'checkmark' : 'copy-outline'}
            size={16}
            color={copied === 'code' ? stockexColors.green : stockexColors.text}
          />
          <Text style={styles.secondaryBtnText}>{copied === 'code' ? 'Copied!' : 'Copy Code'}</Text>
        </TouchableOpacity>
      </View>

      {!compact && (
        <Text style={styles.howItWorks}>
          <Text style={{ fontWeight: '700', color: stockexColors.purple }}>How it works: </Text>
          {REFERRAL_HOW_IT_WORKS}
        </Text>
      )}

      {compact && (
        <Text style={styles.compactHint}>
          Friend ko link bhejo ya signup par code <Text style={{ color: stockexColors.purple }}>{code}</Text> daalne ko bolo.
        </Text>
      )}

      {onViewEarnings ? (
        <TouchableOpacity style={styles.earningsLink} onPress={onViewEarnings}>
          <Text style={styles.earningsLinkText}>View Referral Earnings</Text>
          <Ionicons name="chevron-forward" size={16} color={stockexColors.purple} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.35)',
  },
  cardCompact: { marginBottom: 0 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: stockexColors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(168,85,247,0.2)',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { color: stockexColors.text, fontSize: 18, fontWeight: '800' },
  subtitle: { color: stockexColors.textMuted, fontSize: 13, marginTop: 2, lineHeight: 18 },
  rulesBox: {
    backgroundColor: stockexColors.bgElevated,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  rulesTitle: { color: stockexColors.text, fontWeight: '700', marginBottom: 10 },
  ruleRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  ruleNum: { color: stockexColors.purple, fontWeight: '700', fontSize: 13 },
  ruleText: { color: stockexColors.textMuted, fontSize: 13, flex: 1, lineHeight: 18 },
  fieldBox: {
    backgroundColor: stockexColors.bgElevated,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  fieldLabel: { color: stockexColors.textDim, fontSize: 11, marginBottom: 6, textTransform: 'uppercase' },
  linkText: { color: stockexColors.green, fontSize: 12, fontFamily: 'monospace', marginBottom: 10 },
  codeText: {
    color: stockexColors.text,
    fontSize: 22,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginBottom: 10,
  },
  btnRow: { flexDirection: 'row', gap: 8 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: stockexColors.purple,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  primaryBtnSmall: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: stockexColors.purple,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  secondaryBtnText: { color: stockexColors.text, fontWeight: '600', fontSize: 13 },
  btnDisabled: { opacity: 0.6 },
  howItWorks: { color: stockexColors.textMuted, fontSize: 13, lineHeight: 20, marginTop: 4 },
  compactHint: { color: stockexColors.textDim, fontSize: 12, marginTop: 8, lineHeight: 17 },
  earningsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: stockexColors.border,
  },
  earningsLinkText: { color: stockexColors.purple, fontWeight: '700', fontSize: 14 },
});
