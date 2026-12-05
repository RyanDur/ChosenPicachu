import {ReactElement} from 'react';
import {ChartKind} from '../../ReaderSettings';
import {useControls} from '../../Controls';
import {chartKinds} from '../chart-kinds';

type ChosenChart = {
  pick: (byChart: Record<ChartKind, () => ReactElement>) => ReactElement | null;
};

export const useChosenChart = (): ChosenChart => {
  const {builds} = useControls();
  return {pick: byChart => chartKinds.match(builds, byChart).orNull()};
};
