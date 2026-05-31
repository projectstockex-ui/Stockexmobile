/**
 * Parse wallet API response — mirrors web UserAccounts / UserDashboard merge logic.
 */
export function mergeWalletWithNseBse(walletRaw, nseBse) {
  if (!walletRaw) return null;
  let wallet = { ...walletRaw };

  if (nseBse && nseBse.balance != null) {
    const um = nseBse.usedMargin ?? wallet.nseBseWallet?.usedMargin ?? wallet.usedMargin ?? 0;
    const avail = nseBse.availableBalance ?? Math.max(0, Number(nseBse.balance) - Number(um));
    wallet = {
      ...wallet,
      nseBseWallet: {
        ...(wallet.nseBseWallet || {}),
        ...nseBse,
        usedMargin: um,
        availableBalance: avail,
        transferableBalance: nseBse.transferableBalance ?? avail,
      },
      tradingBalance: nseBse.balance,
      usedMargin: um,
      marginAvailable: avail,
      availableMargin: avail,
    };
    if (nseBse.mainBalance != null && Number(nseBse.mainBalance) >= 0) {
      wallet.cashBalance = nseBse.mainBalance;
      wallet.wallet = {
        ...(wallet.wallet || {}),
        cashBalance: nseBse.mainBalance,
        balance: nseBse.mainBalance,
      };
    }
  }

  return wallet;
}

export function parseWalletBalances(walletData, nseBseWallet) {
  const w = mergeWalletWithNseBse(walletData, nseBseWallet) || walletData || {};
  const nse = nseBseWallet || w.nseBseWallet || {};

  const main =
    w.cashBalance ??
    w.wallet?.cashBalance ??
    w.wallet?.balance ??
    nse.mainBalance ??
    0;

  const nseBal = nse.balance ?? w.tradingBalance ?? w.nseBseWallet?.balance ?? 0;
  const nseUsed = nse.usedMargin ?? w.usedMargin ?? w.nseBseWallet?.usedMargin ?? 0;
  const nseAvail =
    nse.availableBalance ??
    w.nseBseWallet?.availableBalance ??
    Math.max(0, Number(nseBal) - Number(nseUsed));

  return {
    main: Number(main) || 0,
    nseBse: Number(nseBal) || 0,
    nseBseAvailable: Number(nseAvail) || 0,
    nseUsedMargin: Number(nseUsed) || 0,
    mcx: Number(w.mcxWallet?.balance) || 0,
    mcxAvailable: Math.max(
      0,
      (Number(w.mcxWallet?.balance) || 0) - (Number(w.mcxWallet?.usedMargin) || 0)
    ),
    crypto: Number(w.cryptoWallet?.balance) || 0,
    cryptoAvailable: Math.max(
      0,
      (Number(w.cryptoWallet?.balance) || 0) - (Number(w.cryptoWallet?.usedMargin) || 0)
    ),
    forex: Number(w.forexWallet?.balance) || 0,
    forexAvailable: Math.max(
      0,
      (Number(w.forexWallet?.balance) || 0) - (Number(w.forexWallet?.usedMargin) || 0)
    ),
    games: Number(w.gamesWallet?.balance) || 0,
    gamesAvailable: Math.max(
      0,
      (Number(w.gamesWallet?.balance) || 0) - (Number(w.gamesWallet?.usedMargin) || 0)
    ),
    mcxUsedMargin: Number(w.mcxWallet?.usedMargin) || 0,
    cryptoUsedMargin: Number(w.cryptoWallet?.usedMargin) || 0,
    forexUsedMargin: Number(w.forexWallet?.usedMargin) || 0,
  };
}

export function getWalletForMode(walletData, mode) {
  const w = walletData || {};
  const m = String(mode || 'nse').toLowerCase();
  if (m === 'mcx') {
    const balance = Number(w.mcxWallet?.balance) || 0;
    const usedMargin = Number(w.mcxWallet?.usedMargin) || 0;
    return { balance, usedMargin, available: Math.max(0, balance - usedMargin) };
  }
  if (m === 'crypto') {
    const balance = Number(w.cryptoWallet?.balance) || 0;
    const usedMargin = Number(w.cryptoWallet?.usedMargin) || 0;
    return { balance, usedMargin, available: Math.max(0, balance - usedMargin) };
  }
  if (m === 'forex') {
    const balance = Number(w.forexWallet?.balance) || 0;
    const usedMargin = Number(w.forexWallet?.usedMargin) || 0;
    return { balance, usedMargin, available: Math.max(0, balance - usedMargin) };
  }
  const nse = w.nseBseWallet || {};
  const balance = Number(nse.balance ?? w.tradingBalance) || 0;
  const usedMargin = Number(nse.usedMargin ?? w.usedMargin) || 0;
  const available =
    Number(nse.availableBalance ?? w.marginAvailable ?? w.availableMargin) ||
    Math.max(0, balance - usedMargin);
  return { balance, usedMargin, available };
}
