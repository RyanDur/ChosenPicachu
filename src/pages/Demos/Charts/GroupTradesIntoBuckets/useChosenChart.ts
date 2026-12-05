import {ReactElement} from 'react';
import {ChartKind} from '../../ReaderSettings';
import {useControls} from '../../Controls';
import {chartKinds} from '../chart-kinds';

type ChosenChart = {
  drawn: (drawings: Record<ChartKind, () => ReactElement>) => ReactElement | null;
};

export const useChosenChart = (): ChosenChart => {
  const {builds} = useControls();
  return {drawn: drawings => chartKinds.match(builds, drawings).orNull()};
};
