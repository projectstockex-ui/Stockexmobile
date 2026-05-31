import React, { useState } from 'react';

import { ScrollView, Text, StyleSheet, RefreshControl, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useClient } from '../../context/ClientContext';

import WalletCard from '../../components/WalletCard';

import WalletTransferModal from '../../components/WalletTransferModal';

import WalletLedgerModal from '../../components/WalletLedgerModal';

import WalletErrorBanner from '../../components/WalletErrorBanner';

import { stockexColors } from '../../theme/stockexTheme';

import { TRADER_MODES } from '../../constants/traderModes';



export default function MarketScreen({ navigation }) {

  const insets = useSafeAreaInsets();

  const { balances, refreshing, refreshAll, walletError, walletsLoaded } = useClient();

  const [transferMode, setTransferMode] = useState(null);

  const [ledger, setLedger] = useState(null);



  const openTrader = (mode) => {

    navigation.getParent()?.navigate('TraderRoom', { mode: mode.id });

  };



  const showZeroHint = walletsLoaded && !walletError && balances.main === 0 && balances.nseBse === 0;



  return (

    <>

      <ScrollView

        style={styles.container}

        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 16 }}

        refreshControl={

          <RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={stockexColors.green} />

        }

      >

        <Text style={styles.title}>Market & Accounts</Text>

        <Text style={styles.subtitle}>Same wallets as web client dashboard</Text>



        <WalletErrorBanner error={walletError} onRetry={refreshAll} />



        {showZeroHint ? (

          <View style={styles.zeroHint}>

            <Text style={styles.zeroHintText}>
              All balances show ₹0. Pull down to refresh. If the problem persists, logout and login again.
            </Text>

          </View>

        ) : null}



        <WalletCard

          title="Main Wallet"

          subtitle="Cash — deposit & withdraw with admin"

          balance={balances.main}

          color={stockexColors.main}

          icon="cash"

          onTransfer={() => setTransferMode('main-nse')}

          onLedger={() => setLedger({ title: 'Main Wallet Ledger', kind: 'fund' })}

          tradeLabel="Add Funds"

        />



        <WalletCard

          title="NSE & BSE Trading"

          subtitle={`Used margin: ₹${balances.nseUsedMargin.toLocaleString('en-IN')}`}

          balance={balances.nseBse}

          available={balances.nseBseAvailable}

          color={stockexColors.nse}

          icon="trending-up"

          onTrade={() => openTrader(TRADER_MODES.NSE)}

          onTransfer={() => setTransferMode('main-nse')}

          onLedger={() =>

            setLedger({ title: 'NSE/BSE Transfer Ledger', kind: 'subwallet', key: 'trading' })

          }

        />



        <WalletCard

          title="MCX Commodity"

          balance={balances.mcx}

          available={balances.mcxAvailable}

          color={stockexColors.mcx}

          icon="cube"

          onTrade={() => openTrader(TRADER_MODES.MCX)}

          onTransfer={() => setTransferMode('sub')}

          onLedger={() => setLedger({ title: 'MCX Transfer Ledger', kind: 'subwallet', key: 'mcx' })}

        />



        <WalletCard

          title="Crypto Wallet"

          balance={balances.crypto}

          available={balances.cryptoAvailable}

          color={stockexColors.crypto}

          icon="logo-bitcoin"

          onTrade={() => openTrader(TRADER_MODES.CRYPTO)}

          onTransfer={() => setTransferMode('sub')}

          onLedger={() =>

            setLedger({ title: 'Crypto Transfer Ledger', kind: 'subwallet', key: 'crypto' })

          }

        />



        <WalletCard

          title="Forex Wallet"

          balance={balances.forex}

          available={balances.forexAvailable}

          color={stockexColors.forex}

          icon="globe"

          onTrade={() => openTrader(TRADER_MODES.FOREX)}

          onTransfer={() => setTransferMode('sub')}

          onLedger={() =>

            setLedger({ title: 'Forex Transfer Ledger', kind: 'subwallet', key: 'forex' })

          }

        />



        <WalletCard

          title="Games Wallet"

          subtitle="Fantasy games & jackpots"

          balance={balances.games}

          available={balances.gamesAvailable}

          color={stockexColors.games}

          icon="game-controller"

          onTrade={() => navigation.navigate('Games')}

          tradeLabel="Play Games"

          onTransfer={() => setTransferMode('sub')}

          onLedger={() =>

            setLedger({ title: 'Games Activity Ledger', kind: 'games-activity' })

          }

        />

      </ScrollView>



      <WalletTransferModal

        visible={!!transferMode}

        mode={transferMode || 'sub'}

        onClose={() => setTransferMode(null)}

        onSuccess={refreshAll}

      />



      <WalletLedgerModal

        visible={!!ledger}

        onClose={() => setLedger(null)}

        title={ledger?.title}

        ledgerKind={ledger?.kind}

        subwalletKey={ledger?.key}

      />

    </>

  );

}



const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: stockexColors.bg },

  title: { color: stockexColors.text, fontSize: 22, fontWeight: '800', marginBottom: 4 },

  subtitle: { color: stockexColors.textMuted, fontSize: 13, marginBottom: 16 },

  zeroHint: {

    backgroundColor: stockexColors.bgCard,

    borderRadius: 10,

    padding: 12,

    marginBottom: 12,

    borderWidth: 1,

    borderColor: stockexColors.border,

  },

  zeroHintText: { color: stockexColors.textMuted, fontSize: 12, lineHeight: 18 },

});

