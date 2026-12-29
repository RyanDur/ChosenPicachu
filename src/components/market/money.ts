const wholeDollarsFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

const dollarsAndCentsFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

const wholeDollars = (amount: number): string => wholeDollarsFormat.format(amount);

const dollarsAndCents = (amount: number): string => dollarsAndCentsFormat.format(amount);

const bitcoinFormat = new Intl.NumberFormat('en-US', {maximumSignificantDigits: 3});

const bitcoin = (size: number): string => `${bitcoinFormat.format(size)} BTC`;

const deltaLabel = (first: number, last: number): string =>
  `${last < first ? '-' : '+'}${dollarsAndCents(Math.abs(last - first))}`;

type Money = {
  wholeDollars: (amount: number) => string;
  dollarsAndCents: (amount: number) => string;
  bitcoin: (size: number) => string;
  deltaLabel: (first: number, last: number) => string;
};

export const money: Money = {wholeDollars, dollarsAndCents, bitcoin, deltaLabel};
