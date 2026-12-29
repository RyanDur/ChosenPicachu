const countFormat = new Intl.NumberFormat('en-US');

const grouped = (count: number): string => countFormat.format(count);

export const counts = {grouped};
