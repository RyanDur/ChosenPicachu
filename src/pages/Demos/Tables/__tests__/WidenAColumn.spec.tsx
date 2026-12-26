import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {appAddress} from '@__test_support/address';
import {demosAt} from '@pages/Demos/__test_support';
import {aggregations} from '../__test_support';

const widenAColumn = demosAt('tables/resize', '?demos-world=react');

const narrowVwap = 'demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';

describe('the widths of the columns, as the address holds them on the part Widen a column', () => {
  test('should open a copied link with the shares it holds', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={`${widenAColumn}&${narrowVwap}`}/>);
    await aggregations.arrived();

    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
  });

  test('should keep the style sheet’s widths when the link holds shares the address refuses', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={`${widenAColumn}&demos-shares=lookback:30.4,vwap:69.6`}/>);
    await aggregations.arrived();

    expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');
  });

  test('should make no share for a column widened by key before the headers have reported their sizes', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={widenAColumn}/>);
    await aggregations.arrived();

    await aggregations.widenByKey('vwap');

    expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');
  });

  test('should keep a resize in the address, so a copied link opens with the same widths', async () => {
    tradeHistoryKeepsQuiet();
    const linked = `${widenAColumn}&${narrowVwap}`;
    render(<TestApp at={linked}/>);
    await aggregations.arrived();
    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));

    await aggregations.widenByKey('vwap');

    expect(await appAddress.movedOnFrom(linked)).toBe(
      `${widenAColumn}&demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:10,change:16.3`);
  });

  test('should put the widths back as they were when the reader goes back past a resize', async () => {
    tradeHistoryKeepsQuiet();
    const linked = `${widenAColumn}&${narrowVwap}`;
    render(<TestApp at={linked} cameFrom={demosAt('tables', '?demos-world=react')}/>);
    await aggregations.arrived();
    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
    await aggregations.widenByKey('vwap');
    await appAddress.movedOnFrom(linked);

    await appAddress.back();

    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
  });
});
