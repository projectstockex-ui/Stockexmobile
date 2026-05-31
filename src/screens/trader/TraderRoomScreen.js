import React, { useState } from 'react';

import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import ScreenHeader from '../../components/ScreenHeader';

import { MarketDataProvider } from '../../context/MarketDataContext';

import TraderQuotesTab from './TraderQuotesTab';

import TraderPortfolioTab from './TraderPortfolioTab';

import TraderTradeTab from './TraderTradeTab';

import TraderChartTab from './TraderChartTab';

import { TRADER_MODES } from '../../constants/traderModes';

import { stockexColors } from '../../theme/stockexTheme';



const TABS = [

  { id: 'quotes', label: 'Quotes', icon: 'list' },

  { id: 'chart', label: 'Chart', icon: 'bar-chart' },

  { id: 'portfolio', label: 'Portfolio', icon: 'briefcase' },

  { id: 'trade', label: 'Trade', icon: 'swap-vertical' },

];



function TraderRoomBody({ mode, traderMode, activeTab, setActiveTab, selectedInstrument, setSelectedInstrument }) {

  const onSelectInstrument = (inst) => {

    setSelectedInstrument(inst);

    setActiveTab('chart');

  };



  const onChartBuySell = (side) => {

    setActiveTab('trade');

  };



  return (

    <>

      <View style={styles.body}>

        {activeTab === 'quotes' && (

          <TraderQuotesTab mode={mode} onSelectInstrument={onSelectInstrument} />

        )}

        {activeTab === 'chart' && (

          <TraderChartTab

            mode={mode}

            instrument={selectedInstrument}

            onBuySell={onChartBuySell}

          />

        )}

        {activeTab === 'portfolio' && <TraderPortfolioTab mode={mode} />}

        {activeTab === 'trade' && (

          <TraderTradeTab

            mode={mode}

            instrument={selectedInstrument}

            onOrderPlaced={() => setActiveTab('portfolio')}

          />

        )}

      </View>



      <View style={styles.bottomNav}>

        {TABS.map((t) => (

          <TouchableOpacity

            key={t.id}

            style={styles.navItem}

            onPress={() => setActiveTab(t.id)}

          >

            <Ionicons

              name={t.icon}

              size={20}

              color={activeTab === t.id ? traderMode.color : stockexColors.textMuted}

            />

            <Text style={[styles.navLabel, activeTab === t.id && { color: traderMode.color }]}>

              {t.label}

            </Text>

          </TouchableOpacity>

        ))}

      </View>

    </>

  );

}



export default function TraderRoomScreen({ route, navigation }) {

  const mode = route.params?.mode || 'nse';

  const traderMode = TRADER_MODES[mode.toUpperCase()] || TRADER_MODES.NSE;

  const [activeTab, setActiveTab] = useState('quotes');

  const [selectedInstrument, setSelectedInstrument] = useState(null);



  return (

    <View style={styles.container}>

      <ScreenHeader

        title="Trader Room"

        subtitle={traderMode.label}

        onBack={() => navigation.goBack()}

      />



      <MarketDataProvider mode={mode}>

        <TraderRoomBody

          mode={mode}

          traderMode={traderMode}

          activeTab={activeTab}

          setActiveTab={setActiveTab}

          selectedInstrument={selectedInstrument}

          setSelectedInstrument={setSelectedInstrument}

        />

      </MarketDataProvider>

    </View>

  );

}



const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: stockexColors.bg },

  body: { flex: 1 },

  bottomNav: {

    flexDirection: 'row',

    borderTopWidth: 1,

    borderTopColor: stockexColors.border,

    backgroundColor: stockexColors.bgCard,

    paddingBottom: 8,

    paddingTop: 8,

  },

  navItem: { flex: 1, alignItems: 'center' },

  navLabel: { color: stockexColors.textMuted, fontSize: 9, marginTop: 4, fontWeight: '600' },

});

