import {FC, useEffect} from 'react';
import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {marketActions} from '@pages/Demos/Market';
import {Trading, useMarketDispatch} from '@pages/Demos/Market/Trading';
import {aTrade} from '@pages/Demos/Charts/__test_support/trades';
import {tradePath} from '../../Builds/__test_support/trade-path';
import {TradePathBeforeTheFirstTrade} from '@pages/Demos/Tables/Recipe';

const ATradeArrives: FC = () => {
  const dispatch = useMarketDispatch();
  useEffect(() => dispatch(marketActions.tradesArrived([aTrade()])), [dispatch]);
  return null;
};

describe('the path before the first trade', () => {
  test('should wait for the first trade though the page’s market holds one', async () => {
    render(<TestApp at="/"><Trading><ATradeArrives/><TradePathBeforeTheFirstTrade/></Trading></TestApp>);

    expect(await tradePath.step('2 · an action')).toHaveTextContent('waiting for the first trade');
  });
});
