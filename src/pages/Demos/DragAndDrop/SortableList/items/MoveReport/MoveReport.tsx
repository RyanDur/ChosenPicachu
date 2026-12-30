import {FC, PropsWithChildren} from 'react';
import {useMoveReport} from './useMoveReport';

type Props = {
  className: string;
  id?: string;
  'aria-label'?: string;
};

export const MoveReport: FC<PropsWithChildren<Props>> = ({children, ...output}) =>
  <output {...output}>{useMoveReport().toldOr(children)}</output>;
