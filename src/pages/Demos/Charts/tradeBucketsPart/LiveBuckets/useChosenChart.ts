import {ChartKind} from '../../../readerSettings';
import {useControls} from '../../../useControls';
import {chartKinds} from '../../chartKinds';

type ChosenChart = {
  pick: <Picked>(byChart: Record<ChartKind, () => Picked>) => Picked;
};

export const useChosenChart = (): ChosenChart => {
  const {builds} = useControls();
  return {pick: byChart => chartKinds.match(builds, byChart)};
};
