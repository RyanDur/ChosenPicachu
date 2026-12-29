import {ReactNode} from 'react';
import {Outcome, Report} from '../../dragSort';
import {useDragSort} from '../../useDragSort';

const told: Record<Outcome, string> = {moved: 'moved to', stayed: 'stays at', 'went back': 'went back to'};

type ToldMove = {
  toldOr: (beforeAMove: ReactNode) => ReactNode;
};

export const useMoveReport = (): ToldMove => {
  const {report, order} = useDragSort();
  const sentence = ({item, landedAt, outcome}: Report): string =>
    `${item} ${told[outcome]} ${landedAt + 1} of ${order.length}`;
  return {
    toldOr: beforeAMove => report.map(sentence).orElse(beforeAMove)
  };
};
