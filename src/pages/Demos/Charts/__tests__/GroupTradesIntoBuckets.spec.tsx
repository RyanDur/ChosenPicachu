import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demoPage, pageFoot} from '@pages/Demos/__test_support';
import {groupTradesIntoBuckets} from '@pages/Demos/Charts/__test_support';

const theBucketsPage = chartPageAt('group-trades-into-buckets');

describe('the group trades into buckets part', () => {
  test('opens with why a chart needs buckets', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.says('Raw trades arrive too fast to draw. A chart needs one set of numbers '
      + 'for each bucket of time.')).toBeInTheDocument();
  });

  test('is the fourth of the nine chart parts', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.place()).toHaveTextContent('Charts · part 4 of 9');
  });

  test('leads back to joining the past to the present', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await pageFoot.follow('Previous: 3. Join the past to the present');

    expect(await demoPage.findTitle('Join the past to the present')).toBeVisible();
  });

  test('leads on to the price line', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await pageFoot.follow('Next: 5. Price line');

    expect(await demoPage.findTitle('Price line tutorial')).toBeVisible();
  });
});
