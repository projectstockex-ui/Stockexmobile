/** Mock dashboard data — same as web UserHome.jsx */
export const MARKET_NEWS = [
  { id: 1, title: 'Fed Officials Signal Cautious Approach to Rate Cuts in 2026', source: 'Reuters', time: '2h ago', impact: 'high' },
  { id: 2, title: 'Asian Markets Mixed Ahead of US Jobs Data', source: 'Bloomberg', time: '3h ago', impact: 'medium' },
  { id: 3, title: 'Gold Prices Steady as Dollar Weakens', source: 'CNBC', time: '4h ago', impact: 'low' },
  { id: 4, title: 'Oil Rises on Supply Concerns', source: 'Reuters', time: '5h ago', impact: 'medium' },
  { id: 5, title: 'Tech Stocks Lead Wall Street Higher', source: 'MarketWatch', time: '6h ago', impact: 'high' },
];

export const ECONOMIC_EVENTS = [
  { id: 1, time: '09:00', currency: 'USD', event: 'Non-Farm Payrolls', impact: 'high', forecast: '180K', previous: '175K' },
  { id: 2, time: '14:30', currency: 'EUR', event: 'ECB Interest Rate Decision', impact: 'high', forecast: '4.25%', previous: '4.25%' },
  { id: 3, time: '16:00', currency: 'GBP', event: 'Manufacturing PMI', impact: 'medium', forecast: '52.1', previous: '51.8' },
  { id: 4, time: '18:30', currency: 'USD', event: 'ISM Services PMI', impact: 'medium', forecast: '54.0', previous: '53.8' },
];

export const IMPACT_COLORS = {
  high: '#ef4444',
  medium: '#eab308',
  low: '#22c55e',
};
