// Currency conversion utilities
// Exchange rates relative to USD (update these as needed)
const EXCHANGE_RATES = {
  USD: 1,
  PKR: 278, // 1 USD = ~278 PKR
  GBP: 0.79 // 1 USD = ~0.79 GBP
};

const CURRENCY_SYMBOLS = {
  USD: '$',
  PKR: '₨',
  GBP: '£'
};

const CURRENCY_NAMES = {
  USD: 'US Dollar',
  PKR: 'Pakistani Rupee',
  GBP: 'British Pound'
};

export const convertCurrency = (amount, fromCurrency = 'USD', toCurrency = 'USD') => {
  if (fromCurrency === toCurrency) return amount;
  
  // Convert to USD first, then to target currency
  const amountInUSD = amount / EXCHANGE_RATES[fromCurrency];
  const convertedAmount = amountInUSD * EXCHANGE_RATES[toCurrency];
  
  return convertedAmount;
};

export const getCurrencySymbol = (currency) => {
  return CURRENCY_SYMBOLS[currency] || '$';
};

export const getCurrencyName = (currency) => {
  return CURRENCY_NAMES[currency] || 'US Dollar';
};

export const formatCurrency = (amount, currency = 'USD') => {
  const symbol = getCurrencySymbol(currency);
  
  if (currency === 'PKR') {
    // For PKR, don't show decimals
    return `${symbol}${Math.round(amount).toLocaleString()}`;
  } else if (currency === 'GBP') {
    // For GBP, show 2 decimals
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } else {
    // For USD, show 2 decimals
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
};

export const getExchangeRate = (currency) => {
  return EXCHANGE_RATES[currency] || 1;
};
