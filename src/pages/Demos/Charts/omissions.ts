import {chartKinds} from './chart-kinds';
import {LeftOut} from './desk';

const sentenceOf = (omission: LeftOut): string => {
  switch (omission.why) {
    case 'unknown':
      return `“${omission.entry}” isn’t a chart.`;
    case 'repeat':
      return `${chartKinds.names[omission.kind]} was already on the desk.`;
    case 'unknown period':
      return `${chartKinds.names[omission.kind]} has no “${omission.period}” period, so it shows the hour.`;
    case 'no periods':
      return `${chartKinds.names[omission.kind]} has no periods.`;
    case 'none seated':
      return 'No chart was left, so the page shows the price line.';
  }
};

type Omissions = {
  said: (leftOut: readonly LeftOut[]) => string;
};

export const omissions: Omissions = {
  said: leftOut => leftOut.map(sentenceOf).join(' ')
};
