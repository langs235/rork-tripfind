// Fixed exchange rates from EUR base (updated periodically)
const RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  JPY: 163,
  AUD: 1.65,
  CAD: 1.47,
  CHF: 0.97,
  SEK: 11.5,
  NOK: 11.6,
  DKK: 7.46,
  BRL: 5.5,
  INR: 90,
  SGD: 1.45,
  AED: 3.97,
  MXN: 18.5,
};

export const CURRENCY_OPTIONS = [
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'Fr', label: 'Swiss Franc' },
  { code: 'SEK', symbol: 'kr', label: 'Swedish Krona' },
  { code: 'BRL', symbol: 'R$', label: 'Brazilian Real' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'SGD', symbol: 'S$', label: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' },
  { code: 'MXN', symbol: '$', label: 'Mexican Peso' },
];

export function getCurrencySymbol(code: string): string {
  return CURRENCY_OPTIONS.find(c => c.code === code)?.symbol ?? '€';
}

export function convertFromEur(amountEur: number, toCurrency: string): number {
  const rate = RATES[toCurrency] ?? 1;
  return Math.round(amountEur * rate);
}

export function formatPrice(amountEur: number | null | undefined, currency: string = 'EUR'): string {
  if (amountEur == null) return '—';
  const converted = convertFromEur(amountEur, currency);
  const symbol = getCurrencySymbol(currency);
  if (converted >= 10000) {
    return `${symbol}${(converted / 1000).toFixed(1)}k`;
  }
  return `${symbol}${converted.toLocaleString()}`;
}
