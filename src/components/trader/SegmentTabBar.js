import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { stockexColors } from '../../theme/stockexTheme';

/**
 * Segment tabs — equal-width grid, no clipping (NSEFUT, MCXOPT, CRYPTOFUT, etc.)
 */
export default function SegmentTabBar({
  tabs = [],
  activeId,
  onChange,
  accentColor = stockexColors.green,
  embedded = false,
}) {
  const { width: screenWidth } = useWindowDimensions();
  const count = tabs.length;

  const columns = useMemo(() => {
    if (count <= 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 2;
  }, [count]);

  const horizontalPad = 24;
  const gap = 8;
  const innerWidth = screenWidth - horizontalPad;
  const chipWidth = embedded
    ? undefined
    : (innerWidth - gap * (columns - 1)) / columns;

  return (
    <View style={[styles.wrap, embedded && styles.wrapEmbedded]}>
      <View style={[styles.grid, { gap }, embedded && styles.gridEmbedded]}>
        {tabs.map((tab) => {
          const active = activeId === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.chip,
                embedded ? styles.chipEmbedded : { width: chipWidth },
                !embedded && { minHeight: columns === 3 ? 50 : 46 },
                embedded && { minHeight: 46 },
                active && {
                  backgroundColor: accentColor,
                  borderColor: accentColor,
                },
              ]}
              onPress={() => onChange(tab.id)}
              activeOpacity={0.85}
            >
              <Text
                style={[styles.text, active && styles.textOn]}
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
    borderBottomColor: stockexColors.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  wrapEmbedded: {
    borderBottomWidth: 0,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
  },
  gridEmbedded: {
    flexWrap: 'nowrap',
  },
  chip: {
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: stockexColors.bgCard,
    borderWidth: 1.5,
    borderColor: stockexColors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipEmbedded: {
    flex: 1,
  },
  text: {
    color: stockexColors.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    textAlign: 'center',
    includeFontPadding: false,
  },
  textOn: {
    color: '#fff',
  },
});
