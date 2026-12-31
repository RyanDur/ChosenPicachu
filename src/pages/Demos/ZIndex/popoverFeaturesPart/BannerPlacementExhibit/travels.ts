const all = ['down', 'up', 'left', 'right'] as const;

export type Travel = typeof all[number];

const newestFirst = (travel: Travel): boolean => travel === 'up' || travel === 'left';

const isSideways = (travel: Travel): boolean => travel === 'left' || travel === 'right';

export const travels = {all, newestFirst, isSideways};
