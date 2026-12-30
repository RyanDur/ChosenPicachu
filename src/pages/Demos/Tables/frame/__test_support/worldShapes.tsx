import {ReactElement} from 'react';
import {onTestFinished} from 'vitest';
import {render, screen} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {standInFeed} from '@components/market/__test_support';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {tableShape} from './tableShape';
import {vanillaFrame} from './vanillaFrame';

type Shape = ReturnType<typeof tableShape.read>;

const liveAggregations = {name: 'live aggregations'};

const shapesOf = async (
  build: ReactElement,
  html: string,
  booted: (document: Document) => void
): Promise<{react: Shape; vanilla: Shape}> => {
  onTestFinished(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });
  standInTradeHistory.keepsQuiet();
  const {unmount} = render(<TestApp at="/"><LiveMarket>{build}</LiveMarket></TestApp>);
  const react = tableShape.read(await screen.findByRole('region', liveAggregations));
  unmount();

  vanillaFrame.standAs(html, booted);

  return {react, vanilla: tableShape.read(screen.getByRole('region', liveAggregations))};
};

export const worldShapes = {
  of: shapesOf,
  now: (): Shape => tableShape.read(screen.getByRole('region', liveAggregations))
};
