import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { fetchWalletBundle, fetchUserProfile, getStoredUser } from '../api/stockexClient';
import { normalizeStoredUser, persistUserSession } from '../utils/userAuthApi';
import { parseWalletBalances } from '../utils/walletBalances';

const ClientContext = createContext(null);

const WALLET_REFRESH_MS = 30000;

export function ClientProvider({ children }) {
  const [user, setUser] = useState(null);
  const [walletData, setWalletData] = useState(null);
  const [nseBseWallet, setNseBseWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [walletError, setWalletError] = useState(null);
  const [walletsLoaded, setWalletsLoaded] = useState(false);

  const loadUser = useCallback(async () => {
    let stored = normalizeStoredUser(await getStoredUser());
    if (stored?.token && !stored?.referralCode) {
      try {
        const profile = await fetchUserProfile();
        stored = {
          ...stored,
          referralCode: profile.referralCode,
          adminCode: profile.adminCode || stored.adminCode,
          fullName: profile.fullName || stored.fullName,
          phone: profile.phone || stored.phone,
        };
        await persistUserSession(stored);
      } catch {
        /* profile optional */
      }
    }
    setUser(stored);
    return stored;
  }, []);

  const refreshWallets = useCallback(async () => {
    try {
      const { wallet, nseBse } = await fetchWalletBundle();
      setWalletData(wallet);
      setNseBseWallet(nseBse);
      setWalletError(null);
      setWalletsLoaded(true);
      return { wallet, nseBse };
    } catch (e) {
      console.error('[ClientContext] wallet refresh:', e.message);
      setWalletError(e.message || 'Failed to load wallet balances');
      if (e.code === 'SESSION_EXPIRED_OTHER_DEVICE' || e.status === 401) {
        setWalletError(
          e.message ||
            'Session expired — you may be logged in on another device. Please login again.'
        );
      }
      throw e;
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadUser();
      await refreshWallets();
    } catch {
      /* walletError already set */
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [loadUser, refreshWallets]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const interval = setInterval(() => {
      refreshWallets().catch(() => {});
    }, WALLET_REFRESH_MS);
    return () => clearInterval(interval);
  }, [refreshWallets]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshWallets().catch(() => {});
    });
    return () => sub.remove();
  }, [refreshWallets]);

  const balances = useMemo(
    () => parseWalletBalances(walletData, nseBseWallet),
    [walletData, nseBseWallet]
  );

  const value = useMemo(
    () => ({
      user,
      setUser,
      walletData,
      nseBseWallet,
      balances,
      loading,
      refreshing,
      walletError,
      walletsLoaded,
      refreshAll,
      refreshWallets,
      loadUser,
    }),
    [
      user,
      walletData,
      nseBseWallet,
      balances,
      loading,
      refreshing,
      walletError,
      walletsLoaded,
      refreshAll,
      refreshWallets,
      loadUser,
    ]
  );

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}

export function useClient() {
  const ctx = useContext(ClientContext);
  if (!ctx) throw new Error('useClient must be used within ClientProvider');
  return ctx;
}
