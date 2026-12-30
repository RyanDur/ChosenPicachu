import {marketReads} from '@components/market';
import {Candle, candles, Period, PeriodHistory, periodHistory, periods} from '@components/market/candles';
import {useMarketRead} from '@components/market/Trading';
import {usePeriodCandles} from './usePeriodCandles';
import {useDesk} from './useDesk';
import {PeriodChartKind} from './chartKinds';

type ShownCandles = {
  period: Period;
  fetchedPast: PeriodHistory;
  bucketMilliseconds: number;
  candles: readonly Candle[];
};

export const useShownCandles = (kind: PeriodChartKind): ShownCandles => {
  const period = useDesk().periodOf(kind);
  const fetchedPast = usePeriodCandles(period);
  const trades = useMarketRead(marketReads.liveTrades);
  const bucketMilliseconds = periods.bucketMilliseconds[period];
  return {
    period,
    fetchedPast,
    bucketMilliseconds,
    candles: candles.mergeLive(
      periodHistory.candlesOf(fetchedPast),
      candles.bucketTrades(trades, bucketMilliseconds),
      period
    )
  };
};
