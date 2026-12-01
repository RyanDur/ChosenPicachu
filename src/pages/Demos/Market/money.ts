const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

const dollarsAndCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

const dollars = (amount: number): string => wholeDollars.format(amount);

const cents = (amount: number): string => dollarsAndCents.format(amount);

const bitcoinFormat = new Intl.NumberFormat('en-US', {maximumSignificantDigits: 3});

const bitcoin = (size: number): string => `${bitcoinFormat.format(size)} BTC`;

const deltaLabel = (first: number, last: number): string =>
  `${last < first ? '-' : '+'}${cents(Math.abs(last - first))}`;

type Money = {
  dollars: (amount: number) => string;
  cents: (amount: number) => string;
  bitcoin: (size: number) => string;
  deltaLabel: (first: number, last: number) => string;
};

export const money: Money = {dollars, cents, bitcoin, deltaLabel};
