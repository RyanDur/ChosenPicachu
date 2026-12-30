import {unions} from '@components/unions';
import {chartKinds} from '../../chartKinds';
import {DeskOmission} from '../../desk';

const sentenceOf = (omission: DeskOmission): string => unions.caseOf(omission, {
  unknown: ({entry}): string => `“${entry}” isn’t a chart.`,
  repeat: ({kind}): string => `${chartKinds.names[kind]} was already on the desk.`,
  unknownPeriod: ({kind, period}): string =>
    `${chartKinds.names[kind]} has no “${period}” period, so it shows the hour.`,
  noPeriods: ({kind}): string => `${chartKinds.names[kind]} has no periods.`,
  noneSeated: (): string => 'No chart was left, so the page shows the price line.'
});

type OmissionWords = {
  said: (omissions: readonly DeskOmission[]) => string;
};

export const omissionWords: OmissionWords = {
  said: omissions => omissions.map(sentenceOf).join(' ')
};
