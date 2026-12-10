import {FC, PropsWithChildren} from 'react';
import {Outcome, Report} from '../drag-sort';
import {useDragSort} from '../useDragSort';

const told: Record<Outcome, string> = {moved: 'moved to', stayed: 'stays at', 'went back': 'went back to'};

const moveReport = ({item, landedAt, outcome}: Report, count: number): string =>
  `${item} ${told[outcome]} ${landedAt + 1} of ${count}`;

type Props = {
  className: string;
};

export const MoveReport: FC<PropsWithChildren<Props>> = ({className, children}) => {
  const {report, order} = useDragSort();
  return <output className={className} aria-label="move report">{
    report.map(said => moveReport(said, order.length)).orElse(children)
  }</output>;
};
