import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {readingOrder} from '@__test_support/readingOrder';
import {pageTakeover} from '@__test_support/pageTakeover';
import {TestApp} from '@__test_support/TestApp';
import {repository} from '@navigation';
import {standInFeed} from '@components/market/__test_support';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {chartDesk} from '../../ChartDesk/__test_support/chartDesk';
import {clipboards} from '../__test_support/clipboards';
import {workspacePart} from '../__test_support/workspacePart';
import {PrerenderedWorkspace} from '../__test_support/PrerenderedWorkspace';

const theWorkspacePage = chartPageAt('the-workspace');

describe('the workspace part', () => {
  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.opening()).toHaveTextContent(new RegExp(
      '^The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them\\.$'));
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.workingCode()).toEqual([
      ['Charts/desk/desk.ts', repository.file('src/pages/Demos/Charts/desk/desk.ts')],
      ['Charts/desk/useDesk.ts', repository.file('src/pages/Demos/Charts/desk/useDesk.ts')],
      ['PeriodMenu/PeriodMenu.tsx', repository.file('src/pages/Demos/Charts/PeriodMenu/PeriodMenu.tsx')],
      ['ChartDesk/ChartDesk.tsx', repository.file('src/pages/Demos/Charts/ChartDesk/ChartDesk.tsx')],
      ['ChartDesk/useChartTravel.ts', repository.file('src/pages/Demos/Charts/ChartDesk/useChartTravel.ts')],
      ['Axes/axisExtent.ts', repository.file('src/pages/Demos/Charts/Axes/axisExtent.ts')],
      ['Axes/chartAxesContext.ts', repository.file('src/pages/Demos/Charts/Axes/chartAxesContext.ts')],
      ['Axes/useChartAxes.ts', repository.file('src/pages/Demos/Charts/Axes/useChartAxes.ts')],
      ['Axes/Axes.tsx', repository.file('src/pages/Demos/Charts/Axes/Axes.tsx')],
      ['Axes/Axes.css', repository.file('src/pages/Demos/Charts/Axes/Axes.css')],
      ['PriceChart/PriceChart.tsx', repository.file('src/pages/Demos/Charts/PriceChart/PriceChart.tsx')],
      ['Candles/Candles.tsx', repository.file('src/pages/Demos/Charts/Candles/Candles.tsx')]
    ]);
  });

  test('should send the reader to the open a socket part, where Maybe is taught', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInListing('Open a socket part');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('open-a-socket'));
  });

  test('should send the reader to the part that teaches bucketTrades, which the price line and the candles share', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('A desk of charts, kept in the address', 'part 4');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('group-trades-into-buckets'));
  });

  test('should send the reader to the part that teaches mergeLive, which the price line and the candles share', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('A desk of charts, kept in the address', 'part 3');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('join-the-past'));
  });

  test('should link the z-index tab, where the reader built a menu', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(demosPage.linksToTabsIn(await workspacePart.find())).toContainEqual(['Z-index tab', demosAt('z-index')]);
  });

  describe('how a chart moves', () => {
    test('should be told by pointing to the drag sort tab and its last part', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await workspacePart.movesTelling()).toHaveTextContent(new RegExp(
        'Each chart moves by its grip, as the items in the Drag sort tab do\\. The arrow keys and the report a screen '
        + 'reader hears are from its last part\\.$'));
    });

    test('should first tell what the keyboard removes, before pointing on to the drag sort tab', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await workspacePart.movesTelling())
        .toHaveTextContent(/Delete or Backspace removes the chart in focus.*Each chart moves by its grip/);
    });

    test('should send the reader to the drag sort tab', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      await workspacePart.followInMovesTelling('Drag sort tab');

      expect(await demosPage.findTitle('A list item that drags')).toBeVisible();
      expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
    });

    test('should send the reader to the drag sort tab’s last part, which moves its items by the arrow keys', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      await workspacePart.followInMovesTelling('its last part');

      expect(await demosPage.findTitle('The same moves from the keyboard')).toBeVisible();
      expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
    });

    test('should leave the paragraphs after it to where the page keeps the layout', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await workspacePart.afterTheMovesTelling())
        .toHaveTextContent(/^What is new is where the page keeps the layout\./);
    });
  });

  test('should link the state it glosses to the z-index part that defines it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    const whyThePopoverWins = demosAt('z-index/why-the-popover-wins');

    expect(demosPage.linksToPageIn(await workspacePart.find(), whyThePopoverWins))
      .toContainEqual(['state', whyThePopoverWins]);
  });

  test('should send the reader from the period menu’s piece to the z-index part that teaches the popover', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInListing('Why the popover wins');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('should send the reader, where the period menu’s piece glosses class, to the accordions part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInListing('A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('accordions/a-box-remembers-the-fold'));
  });

  test('should link the dials it glosses to the accordions tab, which teaches them', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(demosPage.linksToTabsIn(await workspacePart.find())).toContainEqual(['dials', demosAt('accordions')]);
  });

  test('should hold the desk in a window whose bar says what to do in it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.chartsOnTheDesk()).toBeInTheDocument();
  });

  test('should announce nothing until the reader changes the desk', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.reportOnTheDesk()).toBeEmptyDOMElement();
  });

  test('should announce only what answers a press, the copy outcome and the desk report, apart from the feed lamp', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}
      environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
    await workspacePart.lineLabeled('What the page left out:');
    await workspacePart.copiesTheLink();

    const answers = [await workspacePart.copyOutcome('link copied'), await workspacePart.reportOnTheDesk()];

    expect(await workspacePart.statusesBesideTheFeedLamp()).toEqual(answers);
  });

  test('should show nothing yet in the desk report before the reader changes the desk', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.lineLabeled('The desk report, which a screen reader announces:'))
      .toHaveTextContent(/^The desk report, which a screen reader announces: nothing yet$/);
  });

  test('should empty the desk report once Back brings another desk', async () => {
    render(<TestApp cameFrom={theWorkspacePage} at={chartPageAt('the-workspace', '?demos-charts=price')}/>);
    await chartDesk.findChart('Price line');
    await chartDesk.addChart('Candles');
    await waitFor(async () =>
      expect(await workspacePart.reportOnTheDesk()).toHaveTextContent(/^Candles added$/));

    await appAddress.back();

    await waitFor(async () => expect(await workspacePart.reportOnTheDesk()).toBeEmptyDOMElement());
  });

  describe('under the desk', () => {
    test('should tell what the desk holds before any of its code', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price')}/>);

      const verdict = await workspacePart.verdict();

      expect(readingOrder.breaks([verdict, await workspacePart.scriptListing()])).toEqual([]);
    });

    test('should name the desk before any of its code', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      const caption = await workspacePart.caption();

      expect(readingOrder.breaks([caption, await workspacePart.scriptListing()])).toEqual([]);
    });

    test('should count the charts on the desk and name them in order', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price')}/>);

      expect(await workspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
    });

    test('should count a lone chart as one chart', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie')}/>);

      expect(await workspacePart.verdict()).toHaveTextContent(/^1 chart on the desk: Pie\.$/);
    });

    test('a desk saved with the old name for its charts holds those charts, and reads with the new name', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=candles,price')}/>);

      await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-charts=candles,price$/));
      expect(await workspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
    });

    test('should say what the page left out of the address', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}/>);

      expect(await workspacePart.lineLabeled('What the page left out:'))
        .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\.$/);
    });

    test('should tell what the page left out without announcing it, so the desk report stays the one voice', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')}/>);

      await workspacePart.lineLabeled('What the page left out:');
      expect(workspacePart.announcedAs('What the page left out:')).not.toBeInTheDocument();
    });

    test('where the browser lists its history, should count only the desks Back reaches before another page', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = workspacePart.sessionEntries(
        [`${desk}?demos-charts=candles`, 'https://reader.example/demos/charts/', desk, `${desk}?demos-charts=pie`], 3);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await workspacePart.lineLabeled('Back:')).toHaveTextContent(new RegExp('^Back: 1 earlier desk to go '
        + 'back to\\. An add, a removal, a move with the arrow keys and a chosen period each leave one\\. A drag leaves '
        + 'none\\.$'));
    });

    test('where the browser lists an earlier address with the same desk, should not count it for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/?demos-charts=pie';
      const navigation = workspacePart.sessionEntries([desk, `${desk}&demos-world=vanilla`], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await workspacePart.lineLabeled('Back:'))
        .toHaveTextContent(/^Back: no earlier desk yet\. Change the desk, then press Back\.$/);
    });

    test('where the browser lists two earlier desks, should count both for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = workspacePart.sessionEntries([desk, `${desk}?demos-charts=price,pie`, `${desk}?demos-charts=pie`], 2);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await workspacePart.lineLabeled('Back:')).toHaveTextContent(/^Back: 2 earlier desks to go back to\. /);
    });

    test('where the browser lists one earlier address on this desk, should count it alone for Back', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = workspacePart.sessionEntries([desk, `${desk}?demos-charts=pie`], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await workspacePart.lineLabeled('Back:')).toHaveTextContent(/^Back: 1 earlier desk to go back to\. /);
    });

    test('where the browser lists no earlier address on this desk, should ask for a change first', async () => {
      const desk = 'https://reader.example/demos/charts/the-workspace/';
      const navigation = workspacePart.sessionEntries(['https://reader.example/demos/charts/', desk], 1);
      render(<TestApp at={theWorkspacePage} environment={{navigation}}/>);

      expect(await workspacePart.lineLabeled('Back:'))
        .toHaveTextContent(/^Back: no earlier desk yet\. Change the desk, then press Back\.$/);
    });

    test('where the browser does not list its history, should say which changes leave an earlier desk for Back', async () => {
      render(<TestApp at={theWorkspacePage}/>);

      expect(await workspacePart.lineLabeled('Back:')).toHaveTextContent(new RegExp('^Back: an add, a removal, a move '
        + 'with the arrow keys and a chosen period each leave an earlier desk to go back to\\. A drag leaves none\\.$'));
    });

    test('should give the link to this desk, which opens these charts in this order', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={here} environment={{origin: 'https://reader.example'}}/>);

      const link = await workspacePart.lineLabeled('The link to this desk:');

      expect(link).toHaveTextContent(`The link to this desk: https://reader.example${here}. Anyone who opens it sees these charts in this `
        + 'order. So does a bookmark of it.');
      await workspacePart.followTheDeskLink();
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should leave the Practice tab the reader came from out of the link to this desk', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await workspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${here}`);
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should take the reader to the address the link to this desk shows', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await workspacePart.followTheDeskLink();

      await waitFor(() => expect(`https://reader.example${appAddress.shown()}`).toBe(shown));
    });

    test('should take a reader on a site with no known origin to the address the link to this desk shows', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&practice-place=behavior`} environment={{origin: undefined}}/>);

      const shown = await workspacePart.followTheDeskLink();

      await waitFor(() => expect(appAddress.shown()).toBe(shown));
    });

    test('should show the link to this desk as it opens, without the Demos place the address held', async () => {
      const here = chartPageAt('the-workspace', '?demos-charts=candles,price');
      render(<TestApp at={`${here}&demos-place=tables/menu`} environment={{origin: 'https://reader.example'}}/>);

      const shown = await workspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${here}`);
      await waitFor(() => expect(appAddress.shown()).toBe(here));
    });

    test('should show the link to a desk saved with the old name for its charts by the new name', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=candles,price')} environment={{origin: 'https://reader.example'}}/>);

      const shown = await workspacePart.followTheDeskLink();

      expect(shown).toBe(`https://reader.example${chartPageAt('the-workspace', '?demos-charts=candles,price')}`);
    });
  });

  test('should offer a messy desk to try, keeping the reader\'s other dials', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?demos-parts=hidden&demos-charts=candles')}/>);

    expect(await workspacePart.tryLink())
      .toHaveAttribute('href', chartPageAt('the-workspace', '?demos-parts=hidden&demos-charts=pie,bogus,pie,candles:day'));
  });

  test('should open the messy desk on the charts it could read, the candles by the day', async () => {
    const theirs = chartPageAt('the-workspace', '?demos-charts=candles,price');
    render(<TestApp at={theirs}/>);

    await workspacePart.triesTheMessyDesk();

    expect(await appAddress.movedOnFrom(theirs))
      .toBe(chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day'));
    expect(await workspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Pie, Candles\.$/);
    expect(await chartDesk.findPeriodShown('candle', 'day')).toBeVisible();
  });

  test('should bring the reader\'s own desk back when they press Back after trying the messy one', async () => {
    const theirs = chartPageAt('the-workspace', '?demos-charts=candles,price');
    render(<TestApp cameFrom="/" at={theirs}/>);
    await workspacePart.triesTheMessyDesk();
    await workspacePart.lineLabeled('What the page left out:');

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe(theirs));
    expect(await workspacePart.verdict()).toHaveTextContent(/^2 charts on the desk: Candles, Price line\.$/);
  });

  test('should say its controls\' tab stop outright, so a browser that tabs only to fields still reaches them', async () => {
    render(<TestApp at={theWorkspacePage} environment={{origin: 'https://reader.example'}}/>);

    expect(await workspacePart.addButton()).toHaveAttribute('tabindex', '0');
    expect(await workspacePart.copyButton()).toHaveAttribute('tabindex', '0');
  });

  test('should say under each piece of the desk’s script what it means, and when it runs', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.scriptSteps()).toEqual([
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

      await workspacePart.copiesTheLink();

      expect(clipboard.written).toEqual([`https://reader.example${here}`]);
      expect(await workspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should say when the browser refuses the copy', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);

      await workspacePart.copiesTheLink();

      expect(await workspacePart.copyOutcome('the browser refused the copy')).toBeVisible();
    });

    test('should say the browser refused the copy when it offers no clipboard', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: undefined}}/>);

      await workspacePart.copiesTheLink();

      expect(await workspacePart.copyOutcome('the browser refused the copy')).toBeVisible();
    });

    test('should keep offering the copy by name once it has refused', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);
      await workspacePart.copiesTheLink();
      await workspacePart.copyOutcome('the browser refused the copy');

      expect(await workspacePart.copyButton()).toBeEnabled();
    });

    test('should empty the outcome while a second copy is asked, so its answer is said anew', async () => {
      const clipboard = clipboards.answeringWhenTold();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);
      await workspacePart.copiesTheLink();
      clipboard.copies(0);
      await workspacePart.copyOutcome('link copied');

      await workspacePart.copiesTheLink();

      expect(await workspacePart.shownCopyOutcome('link copied')).toBeUndefined();
      clipboard.copies(1);
      expect(await workspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should say the latest press\'s answer when an earlier one lands after it', async () => {
      const clipboard = clipboards.answeringWhenTold();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);
      await workspacePart.copiesTheLink();
      await workspacePart.copiesTheLink();

      clipboard.copies(1);
      await workspacePart.copyOutcome('link copied');
      clipboard.refuses(0);

      expect(await workspacePart.shownCopyOutcome('the browser refused the copy')).toBeUndefined();
      expect(await workspacePart.copyOutcome('link copied')).toBeVisible();
    });

    test('should not say an earlier copy again when the reader comes back to that desk', async () => {
      render(<TestApp cameFrom="/" at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
      await workspacePart.copiesTheLink();
      await workspacePart.copyOutcome('link copied');
      await workspacePart.triesTheMessyDesk();
      await workspacePart.lineLabeled('What the page left out:');

      await appAddress.back();
      await workspacePart.lineLabeled('The link to this desk:');

      expect(await workspacePart.shownCopyOutcome('link copied')).toBeUndefined();
    });

    test('should clear a refusal once the desk has changed', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);
      await workspacePart.copiesTheLink();
      await workspacePart.copyOutcome('the browser refused the copy');

      await workspacePart.triesTheMessyDesk();
      await workspacePart.lineLabeled('What the page left out:');

      expect(await workspacePart.shownCopyOutcome('the browser refused the copy')).toBeUndefined();
    });

    test('should clear a copy once the desk has changed', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
      await workspacePart.copiesTheLink();
      await workspacePart.copyOutcome('link copied');

      await workspacePart.triesTheMessyDesk();
      await workspacePart.lineLabeled('What the page left out:');

      expect(await workspacePart.shownCopyOutcome('link copied')).toBeUndefined();
    });
  });
});

describe('the live charts’ axes', () => {
  test('should name the price axes’ telling as a part of the page, by its heading', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demosPage.findExhibit('Label the prices and the time')).toBeInTheDocument();
  });

  test('should say under each piece of the axes’ script what it means, and when it runs', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.axesSteps()).toEqual([
      ['The types', 'Never runs. Types are checked before the script runs, and are gone when it does.'],
      ['What there is to label', 'Runs each time the chart is drawn.'],
      ['Where the chart’s details go', 'Runs once, when the page’s script starts.'],
      ['How the chart tells Axes what to label', 'Runs each time the chart is drawn.'],
      ['What Axes writes', 'Runs each time the chart is drawn.']
    ]);
  });

  test('should say under the axes’ style sheet what it means, and when it applies', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await workspacePart.axesStyleSteps()).toEqual([
      ['The stage becomes a grid only when it holds price labels', 'Applies while the stage holds price labels.']
    ]);
  });

  test('should name the candles’ telling as a part of the page, by its heading', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demosPage.findExhibit('Use the same axes')).toBeInTheDocument();
  });

  test('should link where it names the later-siblings combinator to the accordions part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('Label the prices and the time', 'A box remembers the fold, and a rule reads it');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('accordions/a-box-remembers-the-fold'));
  });

  test('should send the reader from its React gloss to the z-index part that teaches it', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('Label the prices and the time', 'Why the popover wins');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('z-index/why-the-popover-wins'));
  });

  test('should send the reader to part 1’s pressure, where the pressure is defined', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('Label the prices and the time', 'The pressure');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(demosAt('charts', '?demos-builds=pressure'));
  });

  test('should send the reader to the open a socket part, where the Maybe the extent is kept in is taught', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    await workspacePart.followInTelling('Label the prices and the time', 'Open a socket part');

    expect(await appAddress.movedOnFrom(theWorkspacePage)).toBe(chartPageAt('open-a-socket'));
  });
});

describe('the workspace before its script runs', () => {
  test('should wait to offer the charts to add', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);

    expect(await workspacePart.addButton()).toBeDisabled();
  });

  test('should add a chart the reader chooses once the script runs', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);
    await pageTakeover.happens();

    await chartDesk.addChart('Candles');

    expect(await chartDesk.findChart('Candles')).toBeVisible();
  });

  test('should wait to offer another period', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);

    expect(await chartDesk.findPeriodShown('price', 'hour')).toBeDisabled();
  });

  test('should show the period the reader chooses once the script runs', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);
    await pageTakeover.happens();

    await chartDesk.choosePeriod('price', 'week');

    expect(await chartDesk.findPeriodShown('price', 'week')).toBeVisible();
  });

  test('should say the feed is connecting', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);
    await workspacePart.find();

    expect(chartDesk.feedStatus()).toHaveTextContent(/^connecting to the live feed…$/);
  });

  test('should already show the link to this desk', async () => {
    render(<TestApp at={theWorkspacePage}><PrerenderedWorkspace/></TestApp>);

    expect(await workspacePart.theDeskLink()).toHaveAccessibleName(theWorkspacePage);
  });
});

describe('a chart part’s foot', () => {
  test('should lead back from the workspace to grouping trades into buckets', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartDesk.findTitle('The workspace', 2);

    await partFoot.follow('Previous: 4. Group trades into buckets, and let the script set the numbers');

    expect(await appAddress.movedOnFrom(chartPageAt('the-workspace'))).toBe(chartPageAt('group-trades-into-buckets'));
  });

  test('should lead on from the workspace, the last part, to the tables tab', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartDesk.findTitle('The workspace', 2);

    await partFoot.follow('Next tab: Tables');

    expect(await appAddress.movedOnFrom(chartPageAt('the-workspace'))).toBe(demosAt('tables'));
  });
});

describe('the workspace’s doorways', () => {
  test('should take the reader through the price line doorway to the first part, building the price line and carrying the desk', async () => {
    const feed = await standInFeed.listens();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.open('Price line');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=price'));
  });

  test('should take the reader through the candles doorway to the first part, building the candles and carrying the desk', async () => {
    const feed = await standInFeed.listens();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.open('Candles');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=candles'));
  });

  test('should take the reader through the pressure doorway to the first part, building the pressure and carrying the desk', async () => {
    const feed = await standInFeed.listens();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.open('Pressure');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=pressure'));
  });

  test('should take the reader through the pie doorway to the first part, building the pie and carrying the desk', async () => {
    const feed = await standInFeed.listens();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await chartDesk.findChart('Price line');

    await chartDesk.open('Pie');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=pie'));
  });
});
