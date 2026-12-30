import {useLocation} from 'react-router';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {ChartKind, chartKinds} from '../chartKinds';
import {chartSetting} from './chartSetting';
import {oldChartPages} from './oldChartPages';

type ChosenChart = {
  kind: ChartKind;
  choose: (kind: ChartKind) => void;
  pick: <Picked>(byChart: Record<ChartKind, () => Picked>) => Picked;
};

export const useChosenChart = (): ChosenChart => {
  const {pathname} = useLocation();
  const {[chartSetting.name]: kind, keep} = useDecodedSearchParams(
    {[chartSetting.name]: chartSetting.decoder},
    {[chartSetting.name]: oldChartPages.kindAt(pathname).orElse('price')}
  );
  return {
    kind,
    choose: next => keep({[chartSetting.name]: next}),
    pick: byChart => chartKinds.match(kind, byChart)
  };
};
