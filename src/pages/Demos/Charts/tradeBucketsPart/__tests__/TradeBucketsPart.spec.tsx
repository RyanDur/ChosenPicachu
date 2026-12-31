import {render} from '@testing-library/react';
import {repository} from '@navigation';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {readerTime} from '@page/pageTime/__test_support';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {feedPauseMilliseconds} from '@pages/Demos/Charts/__test_support';
import {chartDial} from '../../ChartPartSection/ChartDial/__test_support/chartDial';
import {tradeBucketsPart} from '../__test_support/tradeBucketsPart';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';

const partName = 'Group trades into buckets, and let the script set the numbers';
const scriptListing = (): HTMLElement =>
  listings.headed(demosPage.part(partName), listingHeadings.script);
const script = (): string[][] => listings.stepParts(scriptListing());
const htmlSteps = (): string[][] =>
  listings.stepParts(listings.headed(demosPage.part(partName), 'HTML · since part 1'));
const chartSteps = (): string[] => listings.stepsRead(scriptListing()).slice(groupingSteps);
const groupingSteps = 5;
const noted = ['a note', 'when it runs'];
const bucketsPage = chartPageAt('group-trades-into-buckets');
const closedConnectionPage = chartPageAt('group-trades-into-buckets', '?demos-connection=closed');
const startingWords = '8 trades so far, in 3 live buckets. Each trade changes the newest bucket, and the shapes follow.';
const newMinuteWords = '9 trades so far, in 4 live buckets. Each trade changes the newest bucket, and the shapes '
  + 'follow.';

let steppedTime = readerTime.stepped();

beforeEach(() => {
  steppedTime = readerTime.stepped();
});

describe('the chart, drawn by the feed', () => {
  test('counts the trades so far and the live buckets they fill', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.result()).toHaveTextContent(startingWords);
  });

  test('with the connection open, counts each trade as it arrives', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeBucketsPart.result()).toHaveTextContent(newMinuteWords);
  });

  test('while the connection is closed, holds still as time passes', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeBucketsPart.result()).toHaveTextContent(startingWords);
  });

  test('with the connection open, the drawing changes as trades arrive', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 4);

    expect(await tradeBucketsPart.drawingSays(/^lowest close: 95\. /)).toBeInTheDocument();
  });

  test('while the connection is closed, the drawing holds still', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 4);

    expect(await tradeBucketsPart.drawingSays(/^lowest close: 97\. /)).toBeInTheDocument();
  });

  test('a trade in the newest minute changes only the newest bucket', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeBucketsPart.bringNextMessage(4);
    await tradeBucketsPart.drawingSays(/^lowest close: 95\. /);

    await tradeBucketsPart.bringNextMessage();

    expect(await tradeBucketsPart.drawingSays(/^lowest close: 97\. /)).toBeInTheDocument();
    expect(await tradeBucketsPart.result()).toHaveTextContent(/^12 trades so far, in 5 live buckets\./);
  });

  test('brings one message for each press while the connection is closed', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeBucketsPart.bringNextMessage(2);

    expect(await tradeBucketsPart.result()).toHaveTextContent(newMinuteWords);
  });

  test('keeps the reader’s choice of the connection in the address', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await tradeBucketsPart.choose('closed');

    expect(await appAddress.movedOnFrom(bucketsPage)).toBe(closedConnectionPage);
  });

  test('should keep what the drawing stands in for out of what a screen reader announces', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(announcements.include(await tradeBucketsPart.inThisDrawing())).toBe(false);
  });

  test('says the trades are made up, and how often one arrives', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.inThisDrawing()).toHaveTextContent(new RegExp('^In this drawing: the trades are '
      + 'made up, and one arrives every second or two while the connection is open\\. The built page draws from '
      + 'Coinbase\\.'));
  });

  test('names the exhibit in its foot, and says what it draws', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.reads('The chart, drawn by the feed. The chart chosen in the index, drawn from '
      + 'trades as they arrive.')).toBeInTheDocument();
  });
});

describe('the group trades into buckets part', () => {
  test('opens with why a chart needs buckets', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.says('Raw trades arrive too fast to draw. A chart needs one set of numbers '
      + 'for each bucket of time.')).toBeInTheDocument();
  });

  test('is the fourth of the five chart parts', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.place()).toHaveTextContent('Charts · part 4 of 5');
  });

  test('leads back to joining the past to the present', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await partFoot.follow('Previous: 3. Join the past to the present');

    expect(await demosPage.findTitle('Join the past to the present')).toBeVisible();
  });

  test('leads on to the workspace', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await partFoot.follow('Next: 5. The workspace');

    expect(await demosPage.findTitle('The workspace')).toBeVisible();
  });

  test('offers the chart dial, and keeps the chosen chart in the address', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await chartDial.choose('candles');

    expect(await appAddress.movedOnFrom(bucketsPage)).toBe(`${bucketsPage}?demos-builds=candles`);
  });

  test('tells a screen reader what the CSS is when the reader chooses another chart', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    const cssStatus = await tradeBucketsPart.cssLine();
    const priceLineCss = cssStatus.textContent;

    await chartDial.choose('candles');

    expect(await tradeBucketsPart.cssLine()).toBe(cssStatus);
    expect(cssStatus.textContent).not.toBe(priceLineCss);
  });

  test('draws the chart the reader chose', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.drawingNamed('The drawing · 240 across, 80 down, and the volume under it'))
      .toBeInTheDocument();
  });

  test('draws its buckets as candles once the reader chooses candles', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await chartDial.choose('candles');

    expect(await tradeBucketsPart.drawingSays(/^lowest: 96\. /)).toBeInTheDocument();
  });

  test('stretches the candles’ wicks to the lowest price traded, below the lowest close', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.drawingSays(/^lowest: 96\. /)).toBeInTheDocument();
  });

  test('stretches the candles’ wicks to the highest price traded', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.drawingSays('highest: 107')).toBeInTheDocument();
  });

  test('draws the pressure of the live trades, with no sides for the fetched buckets', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.drawingSays('above the line: bought. The tallest side is 5 bitcoin.'))
      .toBeInTheDocument();
  });

  test('cuts the pie from what the live trades bought and sold', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.drawingSays('81% bought, 13 bitcoin')).toBeInTheDocument();
  });

  test('cuts the pie from every live trade, after the oldest live buckets leave the drawing', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 15);

    expect(await tradeBucketsPart.drawingSays('83% bought, 33 bitcoin')).toBeInTheDocument();
  });

  test('draws each trade the reader brings into the chosen chart', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie&demos-connection=closed')} time={steppedTime.time}/>);

    await tradeBucketsPart.bringNextMessage(2);

    expect(await tradeBucketsPart.drawingSays('83% bought, 15 bitcoin')).toBeInTheDocument();
  });
});

describe('the listing of the grouping', () => {
  test('groups the trades and places the line, each step with a note and a line saying when it runs', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(script()).toEqual(Array(7).fill(noted));
  });

  test('with the candles chosen, groups the trades and places the candles, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);
      await tradeBucketsPart.place();

      expect(script()).toEqual(Array(10).fill(noted));
    });

  test('with the pressure chosen, groups the trades and places the bars, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);
      await tradeBucketsPart.place();

      expect(script()).toEqual(Array(12).fill(noted));
    });

  test('with the pie chosen, groups the trades and swings the half discs, each step with a note and when it runs',
    async () => {
      render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);
      await tradeBucketsPart.place();

      expect(script()).toEqual(Array(8).fill(noted));
    });

  test('choosing another chart changes the steps after the grouping', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.place();
    const lineSteps = chartSteps();

    await chartDial.choose('candles');

    expect(chartSteps()).not.toEqual(lineSteps);
  });
});

describe('the HTML since part 1', () => {
  test('follows the script, after the drawing', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(listings.headings(demosPage.part(partName))).toEqual([
      'The drawing · 240 across, 60 down',
      listingHeadings.script,
      'HTML · since part 1'
    ]);
  });

  test('shows the line’s markup with a note and a line saying when it is written', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(htmlSteps()).toEqual([noted]);
  });

  test('choosing the candles on the page changes the HTML listing’s note to the bar’s', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    await chartDial.choose('candles');

    expect(await tradeBucketsPart.reads('The rect itself has not changed. Its four properties still arrive in '
      + 'its style attribute.')).toBeInTheDocument();
  });

  test('with the candles chosen, shows the bar’s row, with its note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(await tradeBucketsPart.reads('The rect itself has not changed. Its four properties still arrive in '
      + 'its style attribute.')).toBeInTheDocument();
    expect(htmlSteps()).toEqual([noted]);
  });

  test('with the pressure chosen, shows the bar’s row, with its note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(await tradeBucketsPart.reads('The rect itself has not changed. Its four properties still arrive in '
      + 'its style attribute.')).toBeInTheDocument();
    expect(htmlSteps()).toEqual([noted]);
  });

  test('with the pie chosen, shows the wedges’ row, with its note and when it is written', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);
    await tradeBucketsPart.place();

    expect(await tradeBucketsPart.reads('The shapes have not changed. The turn and the two swings still arrive in '
      + 'each element’s style attribute.')).toBeInTheDocument();
    expect(htmlSteps()).toEqual([noted]);
  });
});

describe('the listing sends the reader back to part 1', () => {
  test('from the line’s join, where the points were worked out once', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('part 1');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('from the bars’ places, where their numbers were worked out once', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('part 1');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('from the pie’s swings, where their angles were worked out once', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('part 1');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
  });
});

describe('the pressure’s grouping glosses Maybe', () => {
  test('sends the reader to part 2, where Maybe is taught', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('part 2');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
  });
});

describe('the bars’ places gloss component', () => {
  test('sends the reader to the z-index part that teaches it', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('Why the popover wins');

    expect(await appAddress.movedOnFrom(chartPageAt('group-trades-into-buckets', '?demos-builds=candles')))
      .toBe(demosAt('z-index/why-the-popover-wins', '?demos-builds=candles'));
  });
});

describe('the line’s markup glosses class', () => {
  test('sends the reader to the accordions part that teaches it', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await tradeBucketsPart.follow('A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(bucketsPage)).toBe(demosAt('accordions/a-box-remembers-the-fold'));
  });
});

describe('the shapes handed to the drawing gloss context', () => {
  test('with the candles chosen, sends the reader to the z-index part that teaches it', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('context');

    expect(await demosPage.findTitle('Let’s build this feature')).toBeVisible();
  });

  test('with the pressure chosen, sends the reader to the z-index part that teaches it', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);

    await tradeBucketsPart.followInScript('context');

    expect(await demosPage.findTitle('Let’s build this feature')).toBeVisible();
  });
});

describe('the working code', () => {
  const candles = ['market/candles/candles.ts', repository.file('src/components/market/candles/candles.ts')];
  const tally = ['Charts/tally.ts', repository.file('src/pages/Demos/Charts/tally.ts')];
  const shapes = ['Charts/shapes.ts', repository.file('src/pages/Demos/Charts/shapes.ts')];
  const bar = ['Charts/Bar.tsx', repository.file('src/pages/Demos/Charts/Bar.tsx')];
  const bucketPlaces = ['Charts/bucketPlaces.ts', repository.file('src/pages/Demos/Charts/bucketPlaces.ts')];

  test('links the files behind the line’s steps to GitHub', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.workingCode()).toEqual([
      candles,
      ['Charts/sparkline.ts', repository.file('src/pages/Demos/Charts/sparkline.ts')],
      ['chartDrawingPart/drawings/handDrawnLine.ts', repository.file('src/pages/Demos/Charts/chartDrawingPart/drawings/handDrawnLine.ts')],
      ['LineFigure/LineFigure.tsx', repository.file('src/pages/Demos/Charts/chartDrawingPart/LineFigure/LineFigure.tsx')]
    ]);
  });

  test('with the candles chosen, links the files behind the candles’ steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=candles')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.workingCode()).toEqual([
      candles,
      ['Candles/candleShapes.ts', repository.file('src/pages/Demos/Charts/Candles/candleShapes.ts')],
      bucketPlaces,
      shapes,
      bar,
      ['Candles/Candles.tsx', repository.file('src/pages/Demos/Charts/Candles/Candles.tsx')],
      ['Candlesticks/useShapedCandles.ts', repository.file('src/pages/Demos/Charts/Candles/Candlesticks/useShapedCandles.ts')],
      ['Candlesticks/Candlesticks.tsx', repository.file('src/pages/Demos/Charts/Candles/Candlesticks/Candlesticks.tsx')]
    ]);
  });

  test('with the pressure chosen, links the files behind the pressure’s steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pressure')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.workingCode()).toEqual([
      candles,
      tally,
      ['Pressure/pressureShapes.ts', repository.file('src/pages/Demos/Charts/Pressure/pressureShapes.ts')],
      ['Pressure/Pressure.tsx', repository.file('src/pages/Demos/Charts/Pressure/Pressure.tsx')],
      bucketPlaces,
      shapes,
      bar,
      ['PressureBars/useShapedPressure.ts', repository.file('src/pages/Demos/Charts/Pressure/PressureBars/useShapedPressure.ts')],
      ['PressureBars/PressureBars.tsx', repository.file('src/pages/Demos/Charts/Pressure/PressureBars/PressureBars.tsx')]
    ]);
  });

  test('with the pie chosen, links the files behind the pie’s steps', async () => {
    render(<TestApp at={chartPageAt('group-trades-into-buckets', '?demos-builds=pie')} time={steppedTime.time}/>);

    expect(await tradeBucketsPart.workingCode()).toEqual([
      candles,
      tally,
      ['Pie/pieShapes.ts', repository.file('src/pages/Demos/Charts/Pie/pieShapes.ts')],
      ['PieWedges/PieWedges.tsx', repository.file('src/pages/Demos/Charts/Pie/PieWedges/PieWedges.tsx')]
    ]);
  });
});

describe('the parts it builds on', () => {
  test('links part 1, where the numbers were worked out from buckets we made up', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await tradeBucketsPart.follow('Part 1');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('links part 3, where the minutes were fetched', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);

    await tradeBucketsPart.follow('part 3');

    expect(await demosPage.findTitle('Join the past to the present')).toBeVisible();
  });
});

describe('what a screen reader hears', () => {
  test('no count while the feed ticks by itself', async () => {
    render(<TestApp at={bucketsPage} time={steppedTime.time}/>);
    await tradeBucketsPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeBucketsPart.liveRegionsCounting()).toEqual([]);
  });

  test('what the feed kept, when the reader brings a message', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeBucketsPart.bringNextMessage();

    expect(await tradeBucketsPart.feedAnnouncement()).toHaveTextContent(/^10 messages so far: /);
  });
});
