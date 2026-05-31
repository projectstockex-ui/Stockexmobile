import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ClientProvider } from '../context/ClientContext';
import { stockexColors } from '../theme/stockexTheme';

import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';

import HomeScreen from '../screens/client/HomeScreen';
import MarketScreen from '../screens/client/MarketScreen';
import ClientWalletScreen from '../screens/client/ClientWalletScreen';
import GamesHubScreen from '../screens/client/GamesHubScreen';
import GameWebScreen from '../screens/client/GameWebScreen';
import ClientProfileScreen from '../screens/client/ClientProfileScreen';
import ReferralScreen from '../screens/client/ReferralScreen';
import TraderRoomScreen from '../screens/trader/TraderRoomScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const GamesStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: stockexColors.bg,
    card: stockexColors.bgCard,
    border: stockexColors.border,
    primary: stockexColors.green,
    text: stockexColors.text,
  },
};

function GamesNavigator() {
  return (
    <GamesStack.Navigator screenOptions={{ headerShown: false }}>
      <GamesStack.Screen name="GamesHub" component={GamesHubScreen} />
      <GamesStack.Screen name="GameWeb" component={GameWebScreen} />
    </GamesStack.Navigator>
  );
}

function ClientTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: stockexColors.bgCard,
          borderTopColor: stockexColors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: stockexColors.green,
        tabBarInactiveTintColor: stockexColors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: 'home',
            Market: 'grid',
            Games: 'game-controller',
            Wallet: 'wallet',
            Profile: 'person',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Market" component={MarketScreen} />
      <Tab.Screen name="Games" component={GamesNavigator} options={{ unmountOnBlur: true }} />
      <Tab.Screen name="Wallet" component={ClientWalletScreen} />
      <Tab.Screen name="Profile" component={ClientProfileScreen} />
    </Tab.Navigator>
  );
}

function ClientAppStack() {
  return (
    <ClientProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ClientTabs" component={ClientTabs} />
        <Stack.Screen
          name="TraderRoom"
          component={TraderRoomScreen}
          options={{ presentation: 'fullScreenModal' }}
        />
        <Stack.Screen name="Referral" component={ReferralScreen} />
      </Stack.Navigator>
    </ClientProvider>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <RootStack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Auth">
        <RootStack.Screen name="Auth" component={AuthStack} />
        <RootStack.Screen name="ClientApp" component={ClientAppStack} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
