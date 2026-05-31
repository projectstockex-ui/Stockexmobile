import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClient } from '../../context/ClientContext';
import { STOCKEX_GAMES } from '../../constants/games';
import { fetchGameSettings } from '../../api/stockexClient';
import { stockexColors, fmtInr } from '../../theme/stockexTheme';

export default function GamesHubScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { balances, refreshing, refreshAll } = useClient();
  const [gameSettings, setGameSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    fetchGameSettings()
      .then(setGameSettings)
      .catch(() => setGameSettings(null))
      .finally(() => setLoadingSettings(false));
  }, []);

  const isGameEnabled = (gameId) => {
    if (!gameSettings) return true;
    if (gameSettings.gamesEnabled === false) return false;
    if (gameSettings.maintenanceMode) return false;
    const keyMap = {
      updown: 'niftyUpDown',
      btcupdown: 'btcUpDown',
      niftynumber: 'niftyNumber',
      niftybracket: 'niftyBracket',
      niftyjackpot: 'niftyJackpot',
      btcjackpot: 'btcJackpot',
      btcnumber: 'btcNumber',
    };
    const cfg = gameSettings.games?.[keyMap[gameId]];
    return cfg?.enabled !== false;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={stockexColors.purple} />}
    >
      <Text style={styles.title}>Games</Text>
      <View style={styles.balanceCard}>
        <Ionicons name="game-controller" size={28} color={stockexColors.purple} />
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.balanceLabel}>Games Wallet</Text>
          <Text style={styles.balanceVal}>{fmtInr(balances.gamesAvailable, { decimals: 0 })} available</Text>
        </View>
      </View>

      {loadingSettings ? (
        <ActivityIndicator color={stockexColors.purple} style={{ marginTop: 24 }} />
      ) : gameSettings?.maintenanceMode ? (
        <Text style={styles.maintenance}>Games are under maintenance. Try again later.</Text>
      ) : (
        STOCKEX_GAMES.map((game) => {
          const enabled = isGameEnabled(game.id);
          return (
            <TouchableOpacity
              key={game.id}
              style={[styles.gameCard, !enabled && styles.gameDisabled]}
              disabled={!enabled}
              onPress={() => navigation.navigate('GameWeb', { gameId: game.id, gameName: game.name })}
            >
              <View style={[styles.gameIcon, { backgroundColor: `${game.color}22` }]}>
                <Ionicons name={game.icon} size={26} color={game.color} />
              </View>
              <View style={styles.gameBody}>
                <Text style={styles.gameName}>{game.name}</Text>
                <Text style={styles.gameDesc} numberOfLines={2}>{game.description}</Text>
                <Text style={[styles.gameTime, { color: game.color }]}>{game.timeframe}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={stockexColors.textMuted} />
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  title: { color: stockexColors.text, fontSize: 22, fontWeight: '800', marginBottom: 16 },
  balanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  balanceLabel: { color: stockexColors.textMuted, fontSize: 12 },
  balanceVal: { color: stockexColors.purple, fontSize: 20, fontWeight: '800' },
  maintenance: { color: stockexColors.yellow, textAlign: 'center', marginTop: 20 },
  gameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: stockexColors.bgCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: stockexColors.border,
  },
  gameDisabled: { opacity: 0.45 },
  gameIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  gameBody: { flex: 1 },
  gameName: { color: stockexColors.text, fontSize: 16, fontWeight: '700' },
  gameDesc: { color: stockexColors.textMuted, fontSize: 12, marginTop: 4 },
  gameTime: { fontSize: 11, fontWeight: '600', marginTop: 4 },
});
