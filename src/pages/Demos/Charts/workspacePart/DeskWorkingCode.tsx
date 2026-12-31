import {FC} from 'react';
import {WorkingCode} from '../../tutorial';
import deskPath from '../desk/desk.ts?path';
import useDeskPath from '../desk/useDesk.ts?path';
import periodMenuPath from '../PeriodMenu/PeriodMenu.tsx?path';
import chartDeskPath from '../ChartDesk/ChartDesk.tsx?path';
import addMenuPath from '../ChartDesk/AddMenu.tsx?path';
import useDeskChangesPath from '../ChartDesk/useDeskChanges.ts?path';
import useChartTravelPath from '../ChartDesk/useChartTravel.ts?path';
import axisExtentPath from '../Axes/axisExtent.ts?path';
import chartAxesContextPath from '../Axes/chartAxesContext.ts?path';
import useChartAxesPath from '../Axes/useChartAxes.ts?path';
import axesPath from '../Axes/Axes.tsx?path';
import axesCssPath from '../Axes/Axes.css?path';
import priceChartPath from '../PriceChart/PriceChart.tsx?path';
import candlesPath from '../Candles/Candles.tsx?path';

export const DeskWorkingCode: FC = () => <WorkingCode paths={[
  deskPath, useDeskPath, periodMenuPath, chartDeskPath, addMenuPath, useDeskChangesPath, useChartTravelPath,
  axisExtentPath, chartAxesContextPath, useChartAxesPath, axesPath, axesCssPath, priceChartPath, candlesPath
]}/>;
