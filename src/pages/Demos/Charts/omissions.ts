import {unions} from '@components/unions';
import {chartKinds} from './chart-kinds';
import {LeftOut} from './desk';

const sentenceOf = (omission: LeftOut): string => unions.caseOf(omission, 'why', {
  'unknown': ({entry}): string => `“${entry}” isn’t a chart.`,
  'repeat': ({kind}): string => `${chartKinds.names[kind]} was already on the desk.`,
  'unknown period': ({kind, period}): string =>
    `${chartKinds.names[kind]} has no “${period}” period, so it shows the hour.`,
  'no periods': ({kind}): string => `${chartKinds.names[kind]} has no periods.`,
  'none seated': (): string => 'No chart was left, so the page shows the price line.'
});

type Omissions = {
  said: (leftOut: readonly LeftOut[]) => string;
};

export const omissions: Omissions = {
  said: leftOut => leftOut.map(sentenceOf).join(' ')
};
