import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, pageFoot} from '@pages/Demos/__test_support';
import {chartChooser, groupTradesIntoBuckets} from '@pages/Demos/Charts/__test_support';

const theBucketsPage = chartPageAt('group-trades-into-buckets');
const whileClosed = chartPageAt('group-trades-into-buckets', '?demos-connection=closed');
const aSecondAndAHalf = 1500;
const atTheStart = '8 trades so far, in 3 live buckets. Each trade changes the newest bucket, and the shapes follow.';
const onceAMinuteBegins = '9 trades so far, in 4 live buckets. Each trade changes the newest bucket, and the shapes '
  + 'follow.';

beforeEach(() => {
  vi.useFakeTimers({toFake: ['setInterval', 'clearInterval']});
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the chart, drawn by the feed', () => {
  test('counts the trades so far and the live buckets they fill', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.result()).toHaveTextContent(atTheStart);
  });

  test('with the connection open, counts each trade as it arrives', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 2);

    expect(await groupTradesIntoBuckets.result()).toHaveTextContent(onceAMinuteBegins);
  });

  test('while the connection is closed, holds still as time passes', async () => {
    render(<TestApp at={whileClosed}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 2);

    expect(await groupTradesIntoBuckets.result()).toHaveTextContent(atTheStart);
  });

  test('brings one message for each press while the connection is closed', async () => {
    render(<TestApp at={whileClosed}/>);

    await groupTradesIntoBuckets.bringTheNextMessage(2);

    expect(await groupTradesIntoBuckets.result()).toHaveTextContent(onceAMinuteBegins);
  });

  test('keeps the reader’s choice of the connection in the address', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await groupTradesIntoBuckets.choose('closed');

    expect(await appAddress.movedOnFrom(theBucketsPage)).toBe(whileClosed);
  });

  test('says how the trades become one candle for each bucket', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.reads('bucketTrades goes through the live trades in order and makes one '
      + 'candle for each bucket. bucketOpening finds a trade’s bucket by rounding its time down to the start of the '
      + 'bucket. The first trade in a bucket opens the candle. Each later one raises its high or lowers its low if it '
      + 'has to, becomes its close, and adds to its volume.')).toBeInTheDocument();
  });

  test('says the script now works out the numbers part 1 wrote by hand', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.says('Those are the numbers we wrote by hand in part 1. Now the script works '
      + 'them out on every trade and writes them onto the shapes. The CSS has not changed, so each shape slides to its '
      + 'new place by itself.')).toBeInTheDocument();
  });

  test('says the CSS is part 1’s, with the hand-written numbers taken out', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.says('The CSS: the rules from part 1, with the blocks of hand-written numbers '
      + 'taken out. Nothing else in it changed.')).toBeInTheDocument();
  });

  test('says the trades are made up, and how often one arrives', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.reads('In this drawing: the trades are made up, and one arrives every second '
      + 'or two while the connection is open. The built page draws from Coinbase.')).toBeInTheDocument();
  });

  test('names the exhibit in its foot, and says what it draws', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.reads('The chart, drawn by the feed. The chart chosen in the index, drawn from '
      + 'trades as they arrive.')).toBeInTheDocument();
  });
});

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

  test('offers the chart chooser, and keeps the chosen chart in the address', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await chartChooser.choose('candles');

    expect(await appAddress.movedOnFrom(theBucketsPage)).toBe(`${theBucketsPage}?demos-builds=candles`);
  });

  test('draws the chart the reader chose', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    expect(await groupTradesIntoBuckets.drawingNamed('The drawing · 240 across, 80 down, and the volume under it'))
      .toBeInTheDocument();
  });

  test('stretches the candles’ wicks to the lowest price traded, below the lowest close', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    expect(await groupTradesIntoBuckets.drawingSays(/^lowest: 96\. /)).toBeInTheDocument();
  });

  test('stretches the candles’ wicks to the highest price traded', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    expect(await groupTradesIntoBuckets.drawingSays('highest: 107')).toBeInTheDocument();
  });

  test('draws the pressure of the live trades, with no sides for the fetched buckets', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);

    expect(await groupTradesIntoBuckets.drawingSays('above the line: bought. The tallest side is 5 bitcoin.'))
      .toBeInTheDocument();
  });

  test('cuts the pie from what the live trades bought and sold', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

    expect(await groupTradesIntoBuckets.drawingSays('81% bought, 13 bitcoin')).toBeInTheDocument();
  });

  test('cuts the pie from every live trade, after the oldest live buckets leave the drawing', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 15);

    expect(await groupTradesIntoBuckets.drawingSays('83% bought, 33 bitcoin')).toBeInTheDocument();
  });

  test('draws each trade the reader brings into the chosen chart', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie&demos-connection=closed')}/>);

    await groupTradesIntoBuckets.bringTheNextMessage(2);

    expect(await groupTradesIntoBuckets.drawingSays('83% bought, 15 bitcoin')).toBeInTheDocument();
  });
});

describe('what a screen reader hears', () => {
  test('no count while the feed ticks by itself', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 2);

    expect(await groupTradesIntoBuckets.liveRegionsCounting()).toEqual([]);
  });

  test('what the feed kept, when the reader brings a message', async () => {
    render(<TestApp at={whileClosed}/>);

    await groupTradesIntoBuckets.bringTheNextMessage();

    expect(await groupTradesIntoBuckets.whatTheFeedKept()).toHaveTextContent(/^10 messages so far: /);
  });
});
