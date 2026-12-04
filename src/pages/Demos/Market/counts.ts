const countFormat = new Intl.NumberFormat('en-US');

const written = (count: number): string => countFormat.format(count);

export const counts = {written};
