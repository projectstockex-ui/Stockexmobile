import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

function Row({ label, value, valueColor = stockexColors.text, sub }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

function Chip({ label, value }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue}>{value ?? '—'}</Text>
    </View>
  );
}

export default function TraderMarginPanel({
  modeColor,
  wallet,
  preview,
  limitsPreview,
  loading,
  isOptions,
}) {
  const slip = limitsPreview || preview || {};
  const available =
    preview?.displayAvailableBalance ??
    preview?.availableBalance ??
    wallet?.available ??
    0;
  const used = wallet?.usedMargin ?? 0;
  const required = preview?.totalRequired ?? (Number(preview?.marginRequired || 0) + Number(preview?.brokerage || 0));
  const canAfford = required <= (preview?.availableBalance ?? wallet?.available ?? 0);

  return (
    <View style={styles.panel}>
      <Text style={[styles.title, { color: modeColor }]}>Margin & Limits</Text>

      <View style={styles.marginBox}>
        <Row
          label="Available Margin"
          value={fmtInr(available, { decimals: 2 })}
          valueColor={available < 0 ? stockexColors.red : stockexColors.green}
        />
        <Row
          label="Used Margin"
          value={fmtInr(used, { decimals: 2 })}
          valueColor={stockexColors.yellow}
        />
        <Row
          label="Required (margin + brokerage)"
          value={preview ? fmtInr(required, { decimals: 2 }) : '—'}
          valueColor={preview && !canAfford ? stockexColors.red : stockexColors.green}
          sub={loading ? 'Calculating…' : null}
        />
      </View>

      <View style={styles.grid}>
        {isOptions ? (
          <>
            <Chip label="Min Lots" value={slip.minLots ?? 1} />
            <Chip label="Max Lots" value={slip.maxLots ?? '—'} />
            <Chip label="Breakup Lots" value={slip.breakupLots ?? '—'} />
            <Chip label="Per Order" value={slip.perOrderLots ?? '—'} />
            <Chip label="Lot Size" value={slip.lotSize ? `${slip.lotSize} Qty` : '—'} />
          </>
        ) : (
          <>
            <Chip label="Min Qty" value={slip.minQuantity ?? slip.minLots ?? 1} />
            <Chip label="Max Qty" value={slip.maxQuantity ?? slip.maxLots ?? '—'} />
            <Chip label="Breakup Qty" value={slip.breakupQuantity ?? slip.breakupLots ?? '—'} />
            <Chip label="Qty Step" value={slip.quantityStep ?? 1} />
            <Chip label="Lot Size" value={slip.lotSize ? `${slip.lotSize} Qty` : '—'} />
          </>
        )}
      </View>

      {slip.lotsError ? (
        <Text style={styles.error}>{slip.lotsError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: stockexColors.bgCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: stockexColors.border,
    marginBottom: 16,
  },
  title: { fontSize: 14, fontWeight: '800', marginBottom: 10 },
  marginBox: {
    backgroundColor: stockexColors.bgElevated,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: stockexColors.textMuted, fontSize: 13 },
  sub: { color: stockexColors.textDim, fontSize: 10, marginTop: 2 },
  value: { fontSize: 14, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    width: '47%',
    backgroundColor: stockexColors.bg,
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  chipLabel: { color: stockexColors.textDim, fontSize: 10, marginBottom: 4 },
  chipValue: { color: stockexColors.text, fontSize: 14, fontWeight: '700' },
  error: { color: stockexColors.red, fontSize: 12, marginTop: 10 },
});
