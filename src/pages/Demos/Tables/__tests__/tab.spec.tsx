import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {readingOrder} from '@__test_support/readingOrder';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';

describe('the tables tab’s own page', () => {
  test('should open on what the tab is about', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const opening = await tablesTab.findTabsOpening();

    expect(readingOrder.breaks([
      opening,
      demosPage.partTitle('Start with the need'),
      tablesTab.traderSaid()
    ])).toEqual([]);
  });

  test('should name no feature in the tab’s own words above the trader’s quote', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab.featuresNamedAboveTheQuote()).toEqual([]);
  });

  test('should say once what the tab builds on', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab.everyBuildsOn()).toHaveLength(1);
  });

  test('should draw no room for an address under the tab that names no page', async () => {
    render(<TestApp at={demosAt('tables/nowhere')}/>);

    expect(await demosPage.findTitle('There is no room at this address.')).toBeInTheDocument();
  });

  test('should take the reader from what the tab builds on to the charts tab', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.followFromBuildsOn('charts tab');

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(demosAt('charts'));
  });
});
