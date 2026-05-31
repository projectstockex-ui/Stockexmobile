/** Stockex web client palette (dark dashboard) */
export const stockexColors = {
  bg: '#0f1419',
  bgCard: '#1a1f2e',
  bgElevated: '#242938',
  border: '#2d3548',
  text: '#ffffff',
  textMuted: '#9ca3af',
  textDim: '#6b7280',
  green: '#22c55e',
  greenDark: '#16a34a',
  red: '#ef4444',
  yellow: '#eab308',
  orange: '#f97316',
  cyan: '#06b6d4',
  purple: '#a855f7',
  blue: '#3b82f6',
  nse: '#22c55e',
  mcx: '#eab308',
  crypto: '#f97316',
  forex: '#06b6d4',
  games: '#a855f7',
  main: '#22c55e',
};

export const fmtInr = (n, opts = {}) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '₹0';
  return `₹${v.toLocaleString('en-IN', {
    minimumFractionDigits: opts.decimals ?? 0,
    maximumFractionDigits: opts.decimals ?? 2,
    ...opts,
  })}`;
};
