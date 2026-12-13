import {ChartKind} from '../../ReaderSettings';
import {useControls} from '../../Controls';
import {chartKinds} from '../chart-kinds';

type ChosenChart = {
  pick: <Picked>(byChart: Record<ChartKind, () => Picked>) => Picked;
};

export const useChosenChart = (): ChosenChart => {
  const {builds} = useControls();
  return {pick: byChart => chartKinds.match(builds, byChart)};
};
