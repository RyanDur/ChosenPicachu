import {FC, PropsWithChildren} from 'react';
import {Outcome, Report} from '../drag-sort';
import {useDragSort} from '../useDragSort';

const told: Record<Outcome, string> = {moved: 'moved to', stayed: 'stays at', 'went back': 'went back to'};

const moveReport = ({item, landedAt, outcome}: Report, count: number): string =>
  `${item} ${told[outcome]} ${landedAt + 1} of ${count}`;

type Props = {
  className: string;
  id?: string;
  'aria-label'?: string;
};

export const MoveReport: FC<PropsWithChildren<Props>> = ({children, ...output}) => {
  const {report, order} = useDragSort();
  return <output {...output}>{
    report.map(said => moveReport(said, order.length)).orElse(children)
  }</output>;
};
