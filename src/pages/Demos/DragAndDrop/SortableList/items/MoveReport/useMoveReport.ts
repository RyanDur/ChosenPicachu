import {ReactNode} from 'react';
import {Outcome, Report, useDragSort} from '../../../dragSort';

const told: Record<Outcome, string> = {moved: 'moved to', stayed: 'stays at', 'went back': 'went back to'};

type MoveSentence = {
  toldOr: (startingWords: ReactNode) => ReactNode;
};

export const useMoveReport = (): MoveSentence => {
  const {report, order} = useDragSort();
  const sentence = ({item, landedAt, outcome}: Report): string =>
    `${item} ${told[outcome]} ${landedAt + 1} of ${order.length}`;
  return {
    toldOr: startingWords => report.map(sentence).orElse(startingWords)
  };
};
