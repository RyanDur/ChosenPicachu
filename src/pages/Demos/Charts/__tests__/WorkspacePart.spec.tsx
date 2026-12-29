import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {repository} from '@navigation';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {chartsDesk, clipboards, theWorkspacePart} from '@pages/Demos/Charts/__test_support';
import {WorkspaceBuiltAheadOfTime} from '@pages/Demos/Charts/__test_support/WorkspaceBuiltAheadOfTime';

const theWorkspacePage = chartPageAt('the-workspace');

describe('the workspace part', () => {
  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.opening()).toHaveTextContent(new RegExp(
      '^The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them\\.$'));
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.workingCode()).toEqual([
      ['Charts/desk.ts', repository.file('src/pages/Demos/Charts/desk.ts')],
      ['Charts/useDesk.ts', repository.file('src/pages/Demos/Charts/useDesk.ts')],
      ['Charts/PeriodMenu.tsx', repository.file('src/pages/Demos/Charts/PeriodMenu.tsx')],
      ['ChartDesk/ChartDesk.tsx', repository.file('src/pages/Demos/Charts/ChartDesk/ChartDesk.tsx')],
      ['ChartDesk/useChartTravel.ts', repository.file('src/pages/Demos/Charts/ChartDesk/useChartTravel.ts')],
      ['Axes/axisExtent.ts', repository.file('src/pages/Demos/Charts/Axes/axisExtent.ts')],
      ['Axes/chartAxes.ts', repository.file('src/pages/Demos/Charts/Axes/chartAxes.ts')],
      ['Axes/useChartAxes.ts', repository.file('src/pages/Demos/Charts/Axes/useChartAxes.ts')],
      ['Axes/Axes.tsx', repository.file('src/pages/Demos/Charts/Axes/Axes.tsx')],
      ['Axes/Axes.css', repository.file('src/pages/Demos/Charts/Axes/Axes.css')],
      ['PriceChart/PriceChart.tsx', repository.file('src/pages/Demos/Charts/PriceChart/PriceChart.tsx')],
      ['Candles/Candles.tsx', repository.file('src/pages/Demos/Charts/Candles/Candles.tsx')]
    ]);
  });

  test('should send the reader to the open a socket part, where Maybe is taught', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInListing('Open a socket part');

    expect(await demoPage.findTitle('Open a socket')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('open-a-socket'));
  });

  test('should send the reader to the part that teaches bucketTrades, which the price line and the candles share', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('A desk of charts, kept in the address', 'part 4');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('group-trades-into-buckets'));
  });

  test('should send the reader to the part that teaches mergeLive, which the price line and the candles share', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('A desk of charts, kept in the address', 'part 3');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('join-the-past'));
  });

  test('should link the z-index tab, where the reader built a menu', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(demoPage.linksToTabsIn(await theWorkspacePart.find())).toContainEqual(['Z-index tab', demosAt('z-index')]);
  });

  describe('how a chart moves', () => {
    test('should be told by pointing to the drag sort tab and its last part', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await theWorkspacePart.movesTelling()).toHaveTextContent(new RegExp(
        'Each chart moves by its grip, as the items in the Drag sort tab do\\. The arrow keys and the report a screen '
        + 'reader hears are from its last part\\.$'));
    });

    test('should first tell what the keyboard removes, before pointing on to the drag sort tab', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await theWorkspacePart.movesTelling())
        .toHaveTextContent(/Delete or Backspace removes the chart in focus.*Each chart moves by its grip/);
    });

    test('should send the reader to the drag sort tab', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      await theWorkspacePart.followInMovesTelling('Drag sort tab');

      expect(await demoPage.findTitle('A list item that drags')).toBeVisible();
      expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
    });

    test('should send the reader to the drag sort tab’s last part, which moves its items by the arrow keys', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      await theWorkspacePart.followInMovesTelling('its last part');

      expect(await demoPage.findTitle('The same moves from the keyboard')).toBeVisible();
      expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
    });

    test('should leave the paragraphs after it to where the page keeps the layout', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await theWorkspacePart.afterTheMovesTelling())
        .toHaveTextContent(/^What is new is where the page keeps the layout\./);
    });
  });

  test('should link the state it glosses to the z-index part that defines it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    const whyThePopoverWins = demosAt('z-index/why-the-popover-wins');

    expect(demoPage.linksToPageIn(await theWorkspacePart.find(), whyThePopoverWins))
      .toContainEqual(['state', whyThePopoverWins]);
  });

  test('should send the reader from the period menu’s piece to the z-index part that teaches the popover', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInListing('Why the popover wins');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('should send the reader, where the period menu’s piece glosses class, to the accordions part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInListing('A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('accordions/a-box-remembers-the-fold'));
  });

  test('should link the dials it glosses to the accordions tab, which teaches them', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(demoPage.linksToTabsIn(await theWorkspacePart.find())).toContainEqual(['dials', demosAt('accordions')]);
  });

  test('should hold the desk in a window whose bar says what to do in it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.chartsInTheWindow()).toBeInTheDocument();
  });

  test('should announce nothing until the reader changes the desk', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.reportInTheWindow()).toBeEmptyDOMElement();
  });

  test('should announce only what answers a press, the copy outcome and the desk report, apart from the feed lamp', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}
      environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
    await theWorkspacePart.lineLabeled('What the page left out:');
    await theWorkspacePart.copiesTheLink();

    const answers = [await theWorkspacePart.copyOutcome('link copied'), await theWorkspacePart.reportInTheWindow()];

    expect(await theWorkspacePart.statusesBesideTheFeedLamp()).toEqual(answers);
  });

  test('should show nothing yet in the desk report before the reader changes the desk', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.lineLabeled('The desk report, which a screen reader announces:'))
      .toHaveTextContent(/^The desk report, which a screen reader announces: nothing yet$/);
  });

  test('should empty the desk report once Back brings another desk', async () => {
    render(<TestApp cameFrom={theWorkspacePage} at={chartPageAt('the-workspace', '?demos-charts=price')}/>);
    await chartsDesk.findChart('Price line');
    await chartsDesk.addChart('Candles');
    await waitFor(async () =>
      expect(await theWorkspacePart.reportInTheWindow()).toHaveTextContent(/^Candles added$/));

    await appAddress.back();

    await waitFor(async () => expect(await theWorkspacePart.reportInTheWindow()).toBeEmptyDOMElement());
  });

  describe('under the desk', () => {
    test('should tell what the desk holds before any of its code', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price')}/>);

      const verdict = await theWorkspacePart.verdict();

      expect(outOfReadingOrder([verdict, await theWorkspacePart.scriptListing()])).toEqual([]);
    });

    test('should name the desk before any of its code', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      const caption = await theWorkspacePart.caption();

      expect(outOfReadingOrder([caption, await theWorkspacePart.scriptListing()])).toEqual([]);
    });

    test('should count the charts on the desk and name them in order', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price')}/>);

      expect(await theWorkspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
    });

    test('should count a lone chart as one chart', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie')}/>);

      expect(await theWorkspacePart.verdict()).toHaveTextContent(/^1 chart on the desk: Pie\.$/);
    });

    test('a desk saved with the old name for its charts holds those charts, and reads with the new name', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=candles,price')}/>);

      await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-charts=candles,price$/));
      expect(await theWorkspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
    });

    test('should say what the page left out of the address', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}/>);

      expect(await theWorkspacePart.lineLabeled('What the page left out:'))
        .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\.$/);
    });

    test('should tell what the page left out without announcing it, so the desk report stays the one voice', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}/>);

      await theWorkspacePart.lineLabeled('What the page left out:');
      expect(theWorkspacePart.announcedAs('What the page left out:')).not.toBeInTheDocument();
    });

    test('where the browser lists its history, should count only the desks Back reaches before another page', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = theWorkspacePart.sessionEntries(
        [`${desk}?demos-charts=candles`, 'https://reader.example/demos/charts/', desk, `${desk}?demos-charts=pie`], 3);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await theWorkspacePart.lineLabeled('Back:')).toHaveTextContent(new RegExp('^Back: 1 earlier desk to go '
        + 'back to\\. An add, a removal, a move with the arrow keys and a chosen period each leave one\\. A drag leaves '
        + 'none\\.$'));
    });

    test('where the browser lists an earlier address with the same desk, should not count it for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/?demos-charts=pie';
      const navigation = theWorkspacePart.sessionEntries([desk, `${desk}&demos-world=vanilla`], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await theWorkspacePart.lineLabeled('Back:'))
        .toHaveTextContent(/^Back: no earlier desk yet\. Change the desk, then press Back\.$/);
    });

    test('where the browser lists two earlier desks, should count both for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = theWorkspacePart.sessionEntries([desk, `${desk}?demos-charts=price,pie`, `${desk}?demos-charts=pie`], 2);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await theWorkspacePart.lineLabeled('Back:')).toHaveTextContent(/^Back: 2 earlier desks to go back to\. /);
    });

    test('where the browser lists one earlier address on this desk, should count it alone for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = theWorkspacePart.sessionEntries([desk, `${desk}?demos-charts=pie`], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await theWorkspacePart.lineLabeled('Back:')).toHaveTextContent(/^Back: 1 earlier desk to go back to\. /);
    });

    test('where the browser lists no earlier address on this desk, should ask for a change first', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = theWorkspacePart.sessionEntries(['https://reader.example/demos/charts/', desk], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await theWorkspacePart.lineLabeled('Back:'))
        .toHaveTextContent(/^Back: no earlier desk yet\. Change the desk, then press Back\.$/);
    });

    test('where the browser does not list its history, should say which changes leave an earlier desk for Back', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await theWorkspacePart.lineLabeled('Back:')).toHaveTextContent(new RegExp('^Back: an add, a removal, a move '
        + 'with the arrow keys and a chosen period each leave an earlier desk to go back to\\. A drag leaves none\\.$'));
    });

    test('should give the link to this desk, which opens these charts in this order', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={here} environment={{origin: 'https://reader.example'}}/>);

      const link = await theWorkspacePart.lineLabeled('The link to this desk:');

      expect(link).toHaveTextContent(`The link to this desk: https://reader.example${here}. Anyone who opens it sees these charts in this `
        + 'order. So does a bookmark of it.');
      await theWorkspacePart.followTheDeskLink();
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should leave the Practice tab the reader came from out of the link to this desk', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await theWorkspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${here}`);
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should take the reader to the address the link to this desk shows', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await theWorkspacePart.followTheDeskLink();

      await waitFor(() => expect(`https://reader.example${appAddress.shown()}`).toBe(shown));
    });

    test('should take a reader on a site with no known origin to the address the link to this desk shows', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: undefined}}/>);

      const shown = await theWorkspacePart.followTheDeskLink();

      await waitFor(() => expect(appAddress.shown()).toBe(shown));
    });

    test('should show the link to this desk as it opens, without the Demos place the address held', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&demos-place=tables/menu`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await theWorkspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${here}`);
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should show the link to a desk saved with the old name for its charts by the new name', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=candles,price')} environment={{origin: 'https://reader.example'}}/>);

      const shown = await theWorkspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${chartPageAt('the-workspace', '?demos-charts=candles,price')}`);
    });
  });

  test('should offer a messy desk to try, keeping the reader\'s other dials', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-parts=hidden&demos-charts=candles')}/>);

    expect(await theWorkspacePart.tryLink())
      .toHaveAttribute('href', chartPageAt('the-workspace', '?demos-parts=hidden&demos-charts=pie,bogus,pie,candles:day'));
  });

  test('should open the messy desk on the charts it could read, the candles by the day', async () => {
    const theirs = chartPageAt('the-workspace', '?demos-charts=candles,price');
    render(<TestApp at={theirs}/>);

    await theWorkspacePart.triesTheMessyDesk();

    expect(await appAddress.movedOnFrom(theirs))
      .toBe(chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day'));
    expect(await theWorkspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Pie, Candles\.$/);
    expect(await chartsDesk.findPeriodShown('candle', 'day')).toBeVisible();
  });

  test('should bring the reader\'s own desk back when they press Back after trying the messy one', async () => {
    const theirs = chartPageAt('the-workspace', '?demos-charts=candles,price');
    render(<TestApp cameFrom="/" at={theirs}/>);
    await theWorkspacePart.triesTheMessyDesk();
    await theWorkspacePart.lineLabeled('What the page left out:');

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe(theirs));
    expect(await theWorkspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
  });

  test('should say its controls\' tab stop outright, so a browser that tabs only to fields still reaches them', async () => {
    render(<TestApp at={theWorkspacePage} environment={{origin: 'https://reader.example'}}/>);

    expect(await theWorkspacePart.addButton()).toHaveAttribute('tabindex', '0');
    expect(await theWorkspacePart.copyButton()).toHaveAttribute('tabindex', '0');
  });

  test('should say under each piece of the desk’s script what it means, and when it runs', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.scriptSteps()).toEqual([
      ['The types', 'Never runs. Types are checked before the script runs, and are gone when it does.'],
      ['Reads the address', 'Runs each time the page is drawn.'],
      ['Writes the address', 'Run when the reader adds, removes or moves a chart, or chooses its period.'],
      ['The four changes', 'Run when the reader adds, removes or moves a chart, or chooses its period.'],
      ['What the + menu offers', 'Runs each time the page is drawn.'],
      ['Which period a chart shows', 'Runs each time the page is drawn.'],
      ['Where a change goes', 'Run when the reader adds, removes or moves a chart, or chooses its period.'],
      ['What a screen reader calls the chart', 'Runs once, when the page’s script starts.'],
      ['useDesk() gives the period menu periodOf, which reads the chart’s period from the address, and choosePeriod, '
        + 'the change that picks a new one', 'Runs when the chart is drawn, and when the reader chooses a period.'],
      ['The period menu is a popover, the kind of menu taught in the z-index part Why the popover wins',
        'Runs when the chart is drawn, and when the reader chooses a period.']
    ]);
  });

  describe('copying the link to this desk', () => {
    const here = chartPageAt('the-workspace', '?demos-charts=candles,price');

    test('should copy this desk\'s link and say so beside the button', async () => {
      const clipboard = clipboards.accepting();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);

      await theWorkspacePart.copiesTheLink();

      expect(clipboard.written).toEqual([`https://reader.example${here}`]);
      expect(await theWorkspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should say when the browser refuses the copy', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);

      await theWorkspacePart.copiesTheLink();

      expect(await theWorkspacePart.copyOutcome('the browser refused the copy')).toBeVisible();
    });

    test('should say the browser refused the copy when it offers no clipboard', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: undefined}}/>);

      await theWorkspacePart.copiesTheLink();

      expect(await theWorkspacePart.copyOutcome('the browser refused the copy')).toBeVisible();
    });

    test('should keep offering the copy by name once it has refused', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);
      await theWorkspacePart.copiesTheLink();
      await theWorkspacePart.copyOutcome('the browser refused the copy');

      expect(await theWorkspacePart.copyButton()).toBeEnabled();
    });

    test('should empty the outcome while a second copy is asked, so its answer is said anew', async () => {
      const clipboard = clipboards.answeringWhenTold();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);
      await theWorkspacePart.copiesTheLink();
      clipboard.copies(0);
      await theWorkspacePart.copyOutcome('link copied');

      await theWorkspacePart.copiesTheLink();

      expect(await theWorkspacePart.shownCopyOutcome('link copied')).toBeUndefined();
      clipboard.copies(1);
      expect(await theWorkspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should say the latest press\'s answer when an earlier one lands after it', async () => {
      const clipboard = clipboards.answeringWhenTold();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);
      await theWorkspacePart.copiesTheLink();
      await theWorkspacePart.copiesTheLink();

      clipboard.copies(1);
      await theWorkspacePart.copyOutcome('link copied');
      clipboard.refuses(0);

      expect(await theWorkspacePart.shownCopyOutcome('the browser refused the copy')).toBeUndefined();
      expect(await theWorkspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should not say an earlier copy again when the reader comes back to that desk', async () => {
      render(<TestApp cameFrom="/" at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
      await theWorkspacePart.copiesTheLink();
      await theWorkspacePart.copyOutcome('link copied');
      await theWorkspacePart.triesTheMessyDesk();
      await theWorkspacePart.lineLabeled('What the page left out:');

      await appAddress.back();
      await theWorkspacePart.lineLabeled('The link to this desk:');

      expect(await theWorkspacePart.shownCopyOutcome('link copied')).toBeUndefined();
    });

    test('should clear a refusal once the desk has changed', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);
      await theWorkspacePart.copiesTheLink();
      await theWorkspacePart.copyOutcome('the browser refused the copy');

      await theWorkspacePart.triesTheMessyDesk();
      await theWorkspacePart.lineLabeled('What the page left out:');

      expect(await theWorkspacePart.shownCopyOutcome('the browser refused the copy')).toBeUndefined();
    });

    test('should clear a copy once the desk has changed', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
      await theWorkspacePart.copiesTheLink();
      await theWorkspacePart.copyOutcome('link copied');

      await theWorkspacePart.triesTheMessyDesk();
      await theWorkspacePart.lineLabeled('What the page left out:');

      expect(await theWorkspacePart.shownCopyOutcome('link copied')).toBeUndefined();
    });
  });
});

describe('the live charts’ axes', () => {
  test('should name the price axes’ telling as a part of the page, by its heading', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demoPage.findExhibit('Label the prices and the time')).toBeInTheDocument();
  });

  test('should say under each piece of the axes’ script what it means, and when it runs', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.axesSteps()).toEqual([
      ['The types', 'Never runs. Types are checked before the script runs, and are gone when it does.'],
      ['What there is to label', 'Runs each time the chart is drawn.'],
      ['Where the chart’s details go', 'Runs once, when the page’s script starts.'],
      ['How the chart tells Axes what to label', 'Runs each time the chart is drawn.'],
      ['What Axes writes', 'Runs each time the chart is drawn.']
    ]);
  });

  test('should say under the axes’ style sheet what it means, and when it applies', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await theWorkspacePart.axesStyleSteps()).toEqual([
      ['The stage becomes a grid only when it holds price labels', 'Applies while the stage holds price labels.']
    ]);
  });

  test('should name the candles’ telling as a part of the page, by its heading', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demoPage.findExhibit('Use the same axes')).toBeInTheDocument();
  });

  test('should link where it names the later-siblings combinator to the accordions part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('Label the prices and the time', 'A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('accordions/a-box-remembers-the-fold'));
  });

  test('should send the reader from its React gloss to the z-index part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('Label the prices and the time', 'Why the popover wins');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('should send the reader to part 1’s pressure, where the pressure is defined', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('Label the prices and the time', 'The pressure');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('charts', '?demos-builds=pressure'));
  });

  test('should send the reader to the open a socket part, where the Maybe the extent is kept in is taught', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await theWorkspacePart.followInTelling('Label the prices and the time', 'Open a socket part');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('open-a-socket'));
  });
});

describe('the workspace before its script runs', () => {
  test('should wait to offer the charts to add', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);

    expect(await theWorkspacePart.addButton()).toBeDisabled();
  });

  test('should add a chart the reader chooses once the script runs', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);
    await pageAheadOfTime.isTakenOver();

    await chartsDesk.addChart('Candles');

    expect(await chartsDesk.findChart('Candles')).toBeVisible();
  });

  test('should wait to offer another period', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);

    expect(await chartsDesk.findPeriodShown('price', 'hour')).toBeDisabled();
  });

  test('should show the period the reader chooses once the script runs', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);
    await pageAheadOfTime.isTakenOver();

    await chartsDesk.choosePeriod('price', 'week');

    expect(await chartsDesk.findPeriodShown('price', 'week')).toBeVisible();
  });

  test('should say the feed is connecting', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);
    await theWorkspacePart.find();

    expect(chartsDesk.feedStatus()).toHaveTextContent(/^connecting to the live feed…$/);
  });

  test('should already show the link to this desk', async () => {
    render(<TestApp at={theWorkspacePage}><WorkspaceBuiltAheadOfTime/></TestApp>);

    expect(await theWorkspacePart.theDeskLink()).toHaveAccessibleName(theWorkspacePage);
  });
});
