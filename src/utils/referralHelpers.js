import { API_BASE_URL, WEB_CLIENT_URL } from '../config';

/** Web signup link — same pattern as UserLogin (?register=true&ref=CODE). */
export function buildReferralSignupLink(code) {
  if (!code) return '';
  const trimmed = String(code).trim().toUpperCase();

  if (WEB_CLIENT_URL) {
    const base = WEB_CLIENT_URL.replace(/\/$/, '');
    return `${base}/login?register=true&ref=${encodeURIComponent(trimmed)}`;
  }

  if (API_BASE_URL && !API_BASE_URL.includes('stockex.com')) {
    const devWeb = API_BASE_URL.replace(/:5001\/?$/, ':5173');
    return `${devWeb}/login?register=true&ref=${encodeURIComponent(trimmed)}`;
  }

  return `https://stockex.com/login?register=true&ref=${encodeURIComponent(trimmed)}`;
}

export const REFERRAL_RULES = [
  'Share your referral link with friends.',
  'When your friend opens the link, ask them to register on Stockex.',
  'After registering, they can play games and trade.',
  'You earn 5% on Nifty Jackpot when your friend wins for the first time (top 10 only).',
  'Earnings are credited when your friend stays active — trading and playing games continuously for 1 month.',
];

export const REFERRAL_HOW_IT_WORKS =
  "Share your referral link with friends. When they sign up and start trading or playing games, you'll earn 5% of their first game wins (top 10 only) and brokerage from their first trading win!";
