import {render} from '@testing-library/react';
import {repository} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, pageFoot} from '@pages/Demos/__test_support';
import {chartChooser, groupTradesIntoBuckets} from '@pages/Demos/Charts/__test_support';
import {listings} from '@pages/Demos/Recipe/__test_support';

const thePart = 'Group trades into buckets, and let the script set the numbers';
const theListing = (): HTMLElement =>
  listings.headed(demoPage.part(thePart), 'Script · what it means, and when it runs');
const theScript = (): string[][] => listings.stepParts(theListing());
const theHtml = (): string[][] =>
  listings.stepParts(listings.headed(demoPage.part(thePart), 'HTML · since part 1'));
const theChartsSteps = (): string[] => listings.stepsRead(theListing()).slice(groupingSteps);
const groupingSteps = 5;
const noted = ['a note', 'when it runs'];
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

  test('with the connection open, the drawing changes as trades arrive', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 4);

    expect(await groupTradesIntoBuckets.drawingSays(/^lowest close: 95\. /)).toBeInTheDocument();
  });

  test('while the connection is closed, the drawing holds still', async () => {
    render(<TestApp at={whileClosed}/>);
    await groupTradesIntoBuckets.result();

    await groupTradesIntoBuckets.wait(aSecondAndAHalf * 4);

    expect(await groupTradesIntoBuckets.drawingSays(/^lowest close: 97\. /)).toBeInTheDocument();
  });

  test('a trade in the newest minute changes only the newest bucket', async () => {
    render(<TestApp at={whileClosed}/>);
    await groupTradesIntoBuckets.bringTheNextMessage(4);
    await groupTradesIntoBuckets.drawingSays(/^lowest close: 95\. /);

    await groupTradesIntoBuckets.bringTheNextMessage();

    expect(await groupTradesIntoBuckets.drawingSays(/^lowest close: 97\. /)).toBeInTheDocument();
    expect(await groupTradesIntoBuckets.result()).toHaveTextContent(/^12 trades so far, in 5 live buckets\./);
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

  test('says part 1 worked the numbers out from made-up buckets, and the script now works them out from live trades',
    async () => {
      render(<TestApp at={theBucketsPage}/>);

      expect(await groupTradesIntoBuckets.reads('Part 1 worked out these numbers from buckets we made up, again each '
        + 'time we added one. Now the script works them out from live trades, on every trade, and writes them onto the '
        + 'shapes. The CSS still holds the transitions, so each bar, candle and wedge slides to its new place by '
        + 'itself.'))
        .toBeInTheDocument();
    });

  test('says the trades are made up, and how often one arrives', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.opensWith(new RegExp('^In this drawing: the trades are made up, and one arrives '
      + 'every second or two while the connection is open\\. The built page draws from Coinbase\\.'))).toBeInTheDocument();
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

describe('the listing of the grouping', () => {
  test('groups the trades and places the line, each step with a note and a line saying when it runs', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.place();

    expect(theScript()).toEqual(Array(7).fill(noted));
  });

  test('with the candles chosen, groups the trades and places the candles, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);
      await groupTradesIntoBuckets.place();

      expect(theScript()).toEqual(Array(8).fill(noted));
    });

  test('with the pressure chosen, groups the trades and places the bars, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);
      await groupTradesIntoBuckets.place();

      expect(theScript()).toEqual(Array(9).fill(noted));
    });

  test('with the pie chosen, groups the trades and swings the half discs, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);
      await groupTradesIntoBuckets.place();

      expect(theScript()).toEqual(Array(8).fill(noted));
    });

  test('choosing another chart changes the steps after the grouping', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.place();
    const theLinesSteps = theChartsSteps();

    await chartChooser.choose('candles');

    expect(theChartsSteps()).not.toEqual(theLinesSteps);
  });
});

describe('the HTML since part 1', () => {
  test('follows the script, after the drawing', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.place();

    expect(listings.headings(demoPage.part(thePart))).toEqual([
      'The drawing · 240 across, 60 down',
      'Script · what it means, and when it runs',
      'HTML · since part 1'
    ]);
  });

  test('shows the line’s markup with a note and a line saying when it is written', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.place();

    expect(theHtml()).toEqual([noted]);
  });

  test('choosing the candles on the page changes the markup and its note to the bar’s', async () => {
    render(<TestApp at={theBucketsPage}/>);
    await groupTradesIntoBuckets.place();

    await chartChooser.choose('candles');

    expect(await groupTradesIntoBuckets.reads('The rect itself has not changed. Its four properties still arrive in '
      + 'its style attribute.')).toBeInTheDocument();
  });

  test('with the candles chosen, shows the bar’s markup with a note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);
    await groupTradesIntoBuckets.place();

    expect(theHtml()).toEqual([noted]);
  });

  test('with the pressure chosen, shows the bar’s markup with a note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);
    await groupTradesIntoBuckets.place();

    expect(theHtml()).toEqual([noted]);
  });

  test('with the pie chosen, shows the wedges’ markup with a note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);
    await groupTradesIntoBuckets.place();

    expect(theHtml()).toEqual([noted]);
  });

  test('says what the line’s markup wears and takes that part 1’s CSS set', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.reads('The three shapes are part 1’s. Shared classes now carry their '
      + 'strokes: drawn, drawn-line and dashed-drawn on the dashed line, in place of part 1’s .first-close, and '
      + 'current-stroke on the polyline and the dot, in place of the strokes .trend and .newest-close set. The dot’s '
      + 'place, which part 1 set with the translate in .newest-close, now arrives in its style attribute, from numbers '
      + 'the script works out from live trades.')).toBeInTheDocument();
  });

  test('with the line chosen, says the CSS is part 1’s with the dot’s translate moved into its style attribute',
    async () => {
      render(<TestApp at={theBucketsPage}/>);

      expect(await groupTradesIntoBuckets.reads('The CSS: the rules from part 1, with the lines’ strokes moved to '
        + 'shared classes and the dot’s translate moved into its style attribute.')).toBeInTheDocument();
    });

  test('with the candles chosen, says the CSS is part 1’s, unchanged', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    expect(await groupTradesIntoBuckets.reads('The CSS: the rules from part 1, unchanged.')).toBeInTheDocument();
  });

  test('with the pressure chosen, says the CSS is part 1’s, unchanged', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);

    expect(await groupTradesIntoBuckets.reads('The CSS: the rules from part 1, unchanged.')).toBeInTheDocument();
  });

  test('with the pie chosen, says the CSS is part 1’s, unchanged', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

    expect(await groupTradesIntoBuckets.reads('The CSS: the rules from part 1, unchanged.')).toBeInTheDocument();
  });

  test('says the line’s markup is written again on every trade', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.reads('Written again on every trade.')).toBeInTheDocument();
  });

  test('with the candles chosen, says the rect has not changed and its properties still arrive in its style',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

      expect(await groupTradesIntoBuckets.reads('The rect itself has not changed. Its four properties still arrive '
        + 'in its style attribute.')).toBeInTheDocument();
    });

  test('with the candles chosen, says a bar changes when a trade lands in its bucket or moves the scale',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

      expect(await groupTradesIntoBuckets.reads('Changes when a trade lands in its bucket or moves the scale.'))
        .toBeInTheDocument();
    });

  test('with the pressure chosen, says a bar changes when a trade lands in its bucket or moves the scale',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);

      expect(await groupTradesIntoBuckets.reads('Changes when a trade lands in its bucket or moves the scale.'))
        .toBeInTheDocument();
    });

  test('with the pie chosen, says the shapes have not changed and the turn and swings still arrive in their style',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

      expect(await groupTradesIntoBuckets.reads('The shapes have not changed. The turn and the two swings still '
        + 'arrive in each element’s style attribute.')).toBeInTheDocument();
    });

  test('with the pie chosen, says the wedges are written again on every trade', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

    expect(await groupTradesIntoBuckets.reads('Written again on every trade.')).toBeInTheDocument();
  });
});

describe('the listing sends the reader back to part 1', () => {
  test('from the line’s join, where the points were worked out once', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await groupTradesIntoBuckets.followInTheScript('part 1');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('from the bars’ places, where their numbers were worked out once', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    await groupTradesIntoBuckets.followInTheScript('part 1');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('from the pie’s swings, where their angles were worked out once', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

    await groupTradesIntoBuckets.followInTheScript('part 1');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
  });
});

describe('the working code', () => {
  const candles = ['Market/candles.ts', repository.file('src/pages/Demos/Market/candles.ts')];
  const tally = ['Charts/tally.ts', repository.file('src/pages/Demos/Charts/tally.ts')];
  const shapes = ['Charts/shapes.ts', repository.file('src/pages/Demos/Charts/shapes.ts')];
  const bar = ['Charts/Bar.tsx', repository.file('src/pages/Demos/Charts/Bar.tsx')];

  test('links the files behind the line’s steps to GitHub', async () => {
    render(<TestApp at={theBucketsPage}/>);

    expect(await groupTradesIntoBuckets.workingCode()).toEqual([
      candles,
      ['Charts/sparkline.ts', repository.file('src/pages/Demos/Charts/sparkline.ts')],
      ['DrawTheChart/hand-drawn.ts', repository.file('src/pages/Demos/Charts/DrawTheChart/hand-drawn.ts')],
      ['DrawTheChart/LineFigure.tsx', repository.file('src/pages/Demos/Charts/DrawTheChart/LineFigure.tsx')]
    ]);
  });

  test('with the candles chosen, links the files behind the candles’ steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')}/>);

    expect(await groupTradesIntoBuckets.workingCode()).toEqual([
      candles,
      ['Candles/candle-shapes.ts', repository.file('src/pages/Demos/Charts/Candles/candle-shapes.ts')],
      shapes,
      bar
    ]);
  });

  test('with the pressure chosen, links the files behind the pressure’s steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')}/>);

    expect(await groupTradesIntoBuckets.workingCode()).toEqual([
      candles,
      tally,
      ['Pressure/pressure-shapes.ts', repository.file('src/pages/Demos/Charts/Pressure/pressure-shapes.ts')],
      shapes,
      bar
    ]);
  });

  test('with the pie chosen, links the files behind the pie’s steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')}/>);

    expect(await groupTradesIntoBuckets.workingCode()).toEqual([
      candles,
      tally,
      ['Pie/pie-shapes.ts', repository.file('src/pages/Demos/Charts/Pie/pie-shapes.ts')],
      ['Pie/PieWedges.tsx', repository.file('src/pages/Demos/Charts/Pie/PieWedges.tsx')]
    ]);
  });
});

describe('the parts it builds on', () => {
  test('links part 1, where the numbers were worked out from buckets we made up', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await groupTradesIntoBuckets.follow('Part 1');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('links part 3, where the minutes were fetched', async () => {
    render(<TestApp at={theBucketsPage}/>);

    await groupTradesIntoBuckets.follow('part 3');

    expect(await demoPage.findTitle('Join the past to the present')).toBeVisible();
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
