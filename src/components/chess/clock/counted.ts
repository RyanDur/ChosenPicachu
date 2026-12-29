const of = (count: number, units: string): string => `${count} ${count === 1 ? units.slice(0, -1) : units}`;

export const counted = {of};
