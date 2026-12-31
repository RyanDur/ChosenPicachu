import {render, waitFor} from '@testing-library/react';
import {not} from '@ryandur/sand';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {aggregations, tablesTab} from '@pages/Demos/Tables/__test_support';
import {tablesStories} from '@pages/Demos/Tables/stories/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {explanation, listings} from '@pages/Demos/tutorial/__test_support';
import {headingAbove} from '@__test_support/headingAbove';

const needPartTitle = 'Start with the need';
const needPage = demosAt('tables/the-need-and-its-clues');
const sketchTitle = 'Sketch a design from the need';
const sketchPage = demosAt('tables/the-sketch');
const unanswered = 'what a design cannot tell us';
const settled = 'what the sketch settles';
const sketchName = 'The sketch: periods down the side, measures across the top';
const slicesTitle = 'Slice the design into stories';
const slicesPage = demosAt('tables/the-slices');
const stillTableTitle = 'Read the market in a table';
const stillStoryWords = 'The trader can read the market in a table';
const storyTitle = 'The story';
const stillTablePage = demosAt('tables/the-still-table');
const liveTableTitle = 'Watch the market live';
const liveExhibitName = 'The table, kept current by a store';
const liveTablePage = demosAt('tables/the-live-table-and-the-store');
const standingStill = 'The table, standing still';

describe('the table’s exhibit', () => {
  test('the tables tab should show no table', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.findOpening();

    expect(aggregations.shown()).not.toBeInTheDocument();
  });

  test('the part Read the market in a table should frame the table standing still', async () => {
    render(<TestApp at={stillTablePage}/>);

    expect(await tablesTab.stillTableFramedBy(standingStill)).toBeInTheDocument();
  });

  test('should frame the sketch on its page as a sketch of periods and measures', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await tablesTab.drawnSketch(sketchName)).toBeInTheDocument();
  });
});

describe('the tables tab’s parts, each on its own page', () => {
  test('the need’s page should open with the tab’s own opening, above the part’s title', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(tablesTab.openingIfAny()).toBeVisible();
    expect(tablesTab.openingStandsBefore(needPartTitle)).toBe(true);
  });

  test('the tab’s own opening on the need’s page should stand outside the part, so the part opens with its own title',
    async () => {
      render(<TestApp at={needPage}/>);

      await tablesTab.place();

      expect(tablesTab.openingStandsIn(needPartTitle)).toBe(false);
    });

  test('the sketch’s page should leave the tab’s own opening to the need’s page', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(tablesTab.openingIfAny()).not.toBeInTheDocument();
  });

  test('following the need from the tables tab should open its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.followPart(needPartTitle);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(needPage);
    expect(await tablesTab.place()).toBeVisible();
    expect(tablesTab.traderNeedSection()).toBeVisible();
  });

  test('the need’s page should show no table, only the need', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(aggregations.shown()).not.toBeInTheDocument();
    expect(tablesTab.wordsQuoted()).toHaveLength(6);
    expect(tablesTab.titleShown('Sketch a design from the need')).not.toBeInTheDocument();
  });

  test('the need’s page should quote each need’s words from what the trader said', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();
    const said = tablesTab.traderSaid().textContent;
    const phrases = tablesTab.wordsQuoted().map(words => (words.textContent ?? '').replace(/^“|”$/g, ''));

    expect(phrases.filter(phrase => not(said.includes(phrase)))).toEqual([]);
  });

  test('no need on the need’s page should name a table or any other element', async () => {
    const elements =
      /\b(elements?|tables?|columns?|rows?|cells?|headers?|lists?|grids?|charts?|menus?|buttons?|links?|dialogs?|inputs?|forms?)\b/i;
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(tablesTab.needsStated().map(need => need.textContent).filter(need => elements.test(need))).toEqual([]);
  });

  test('the need’s page should say its place among the parts', async () => {
    render(<TestApp at={needPage}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 1 of 9');
  });

  test('the need’s page should head the need once, as its title', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(needPartTitle, 2)).toHaveLength(1);
    expect(tablesTab.titles(needPartTitle)).toHaveLength(1);
  });

  test('the need’s page should link the grip and its arrow keys to the drag sort tab’s keyboard part', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(demosPage.linksTo(tablesTab.buildsOn(), demosAt('drag-and-drop/the-same-moves-from-the-keyboard')))
      .toEqual([['drag sort tab', demosAt('drag-and-drop/the-same-moves-from-the-keyboard')]]);
  });

  test('the need’s page should link each tab it builds on to that tab', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(demosPage.linksToTabsIn(tablesTab.buildsOn())).toEqual([
      ['charts tab', demosAt('charts')],
      ['z-index tab', demosAt('z-index')],
      ['accordions tab', demosAt('accordions')]
    ]);
  });

  test('the need’s page should take the reader to the charts’ open a socket part, where Maybe is taught', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.follow('Open a socket part');

    expect(await appAddress.movedOnFrom(needPage)).toBe(chartPageAt('open-a-socket'));
  });

  test('the need’s page should link the z-index part that reads needs out of what someone said', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(demosPage.linksTo(tablesTab.buildsOn(), demosAt('z-index/lets-build-this-feature')))
      .toEqual([['Let’s build this feature', demosAt('z-index/lets-build-this-feature')]]);
  });

  test('the need’s page should say reducers.fromSome comes from the charts part that defines it', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(tablesTab.buildsOn()).toHaveTextContent('Maybe and reducers.fromSome from its Open a socket part');
  });

  test('the need’s page should link unions.caseOf to the charts part that defines it', async () => {
    render(<TestApp at={needPage}/>);

    await tablesTab.place();

    expect(demosPage.linksTo(tablesTab.buildsOn(), demosAt('charts/the-workspace')))
      .toEqual([['unions.caseOf', demosAt('charts/the-workspace')]]);
  });

  test('the build chosen on the tables tab should carry into the part it opens', async () => {
    render(<TestApp at={demosAt('tables', '?demos-world=vanilla')}/>);

    await tablesTab.followPart(needPartTitle);

    expect(await appAddress.movedOnFrom(demosAt('tables', '?demos-world=vanilla'))).toBe(demosAt('tables/the-need-and-its-clues', '?demos-world=vanilla'));
  });

  test('the need’s page should lead back to the charts tab and on to the sketch’s page, by number and title, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous tab: Charts', demosAt('charts', '?demos-world=vanilla')],
        ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?demos-world=vanilla')]
      ]);
    });

  test('should title the need’s page with its tab', async () => {
    render(<TestApp at={needPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('should keep Tables as the current tab on the need’s page', async () => {
    render(<TestApp at={needPage}/>);

    expect(await demoTabs.currentButNotPage()).toEqual(['Tables']);
  });

  test('following the sketch from the tables tab should open its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.followPart(sketchTitle);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(sketchPage);
    expect(await tablesTab.place()).toBeVisible();
    expect(tablesTab.titleShown(unanswered)).toBeVisible();
  });

  test('the sketch’s page should show no table, only the sketch', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(aggregations.shown()).not.toBeInTheDocument();
    expect(tablesTab.titleShown(unanswered)).toBeVisible();
    expect(tablesTab.traderNeedSection()).not.toBeInTheDocument();
    expect(tablesTab.titleShown('Slice the design into stories')).not.toBeInTheDocument();
  });

  test('the sketch’s table should name its rows and columns', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(await tablesTab.sketchColumns(sketchName))
      .toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect((await tablesTab.sketchHeaders(sketchName)).rows).toHaveLength(5);
  });

  test('the sketch’s table should be named for what it shows', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await tablesTab.sketchNamed(sketchName)).toBeVisible();
  });

  test('the sketch’s page should say its place among the parts', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 2 of 9');
  });

  test('the sketch’s page should head the sketch once, as its title', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(sketchTitle, 2)).toHaveLength(1);
    expect(tablesTab.titles(sketchTitle)).toHaveLength(1);
  });

  test('the sketch’s page should head what a design cannot tell us one level under its title', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(unanswered, 3)).toHaveLength(1);
  });

  test('the sketch’s page should set out what we choose for each need, under the need, what we choose and why',
    async () => {
      render(<TestApp at={sketchPage}/>);

      await tablesTab.place();

      expect(tablesTab.designHeadings()).toEqual(['the need', 'what we choose', 'why']);
    });

  test('the sketch’s page should say, under its name, that each need points to a piece of the design', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await demosPage.findSays('Each need points to a piece of the design.')).toBeVisible();
  });

  test('the sketch’s page should make its seven choices in the board’s order, the table first and moving a column and moving a row in rows of their own',
    async () => {
      render(<TestApp at={sketchPage}/>);

      await tablesTab.place();

      expect(tablesTab.choices().map(choice => choice.textContent)).toEqual([
        'A table.',
        'The cells rewrite themselves in place.',
        'A column moves by its header, with the pointer or the arrow keys.',
        'A row moves by its grip, with the pointer or the arrow keys.',
        'A menu on the column’s header.',
        'A handle on the column’s edge.',
        'No submit button and no reload.'
      ].map(choice => expect.stringContaining(choice)));
    });

  test('the sketch’s page should say what the sketch settles: the measures, the periods, the precision and the density',
    async () => {
      render(<TestApp at={sketchPage}/>);

      const lines = explanation.passagesIn(await explanation.part(settled));

      expect(lines.map(line => line.textContent)).toEqual([
        'Which measures: trades, buys, sells, volume, vwap and change.',
        'Which periods: this minute, the last 5 minutes, the last 15 minutes, this hour and the session.',
        'How much precision each number shows.',
        'How dense the table is.'
      ]);
    });

  test('the sketch’s page should close on the questions going back to the people asking for the feature', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await tablesTab.closingWordsIn(sketchTitle)).toMatch(/^These are questions for the people asking for the feature\./);
  });

  test('the sketch should leave every number’s cell empty', async () => {
    render(<TestApp at={sketchPage}/>);

    await tablesTab.place();

    expect(new Set(await tablesTab.sketchCells(sketchName))).toEqual(new Set(['']));
  });

  test('the sketch’s page should put what a design cannot tell us last among its headings', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await tablesTab.lastTitleIn(sketchTitle)).toBe(unanswered);
  });

  test('the sketch’s page should hold what a design cannot tell us as a section of its own, its questions under its title',
    async () => {
      render(<TestApp at={sketchPage}/>);

      const [firstQuestion] = explanation.passagesIn(await explanation.part(unanswered));

      expect(headingAbove.nearest(firstQuestion)).toBe(unanswered);
    });

  test('the sketch’s page should lead back to the need’s page and on to the slices’ page, by number and title, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/the-sketch', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous: 1. Start with the need', demosAt('tables/the-need-and-its-clues', '?demos-world=vanilla')],
        ['Next: 3. Slice the design into stories', demosAt('tables/the-slices', '?demos-world=vanilla')]
      ]);
    });

  test('the tables tab should lead to the sketch’s page instead of showing the sketch', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.partLink(sketchTitle);

    expect(tablesTab.titleShown(unanswered)).not.toBeInTheDocument();
  });

  test('should title the sketch’s page with its tab', async () => {
    render(<TestApp at={sketchPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('following the slices from the tables tab should open their page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.followPart(slicesTitle);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(slicesPage);
    expect(await tablesTab.place()).toBeVisible();
    expect(tablesStories.wholeStory()).toBeVisible();
  });

  test('the slices’ page should show no table, only the stories', async () => {
    render(<TestApp at={slicesPage}/>);

    await tablesTab.place();

    expect(aggregations.shown()).not.toBeInTheDocument();
    expect(tablesStories.wholeStory()).toBeVisible();
    expect(tablesTab.titleShown(unanswered)).not.toBeInTheDocument();
  });

  test('the slices’ page should say its place among the parts', async () => {
    render(<TestApp at={slicesPage}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 3 of 9');
  });

  test('the slices’ page should head the slices once, as its title', async () => {
    render(<TestApp at={slicesPage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(slicesTitle, 2)).toHaveLength(1);
    expect(tablesTab.titles(slicesTitle)).toHaveLength(1);
  });

  test('the slices’ page should head its story one level under its title', async () => {
    render(<TestApp at={slicesPage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(storyTitle, 3)).toHaveLength(1);
  });

  test('the slices’ page should lead back to the sketch’s page and on to the part Read the market in a table, by number and title, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/the-slices', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?demos-world=vanilla')],
        ['Next: 4. Read the market in a table', demosAt('tables/the-still-table', '?demos-world=vanilla')]
      ]);
    });

  test('the tables tab should lead to the slices’ page instead of showing the slices', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.partLink(slicesTitle);

    expect(tablesTab.titleShown(storyTitle)).not.toBeInTheDocument();
  });

  test('should title the slices’ page with its tab', async () => {
    render(<TestApp at={slicesPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('following the part Read the market in a table from the tables tab should open its page on the table standing still',
    async () => {
      render(<TestApp at={demosAt('tables')}/>);

      await tablesTab.followPart(stillTableTitle);

      expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(stillTablePage);
      expect(await tablesTab.stillTableFramedBy(standingStill)).toBeInTheDocument();
    });

  test('the part Read the market in a table should name its section by its title', async () => {
    render(<TestApp at={stillTablePage}/>);

    await tablesTab.place();

    expect(demosPage.part(stillTableTitle)).toBeVisible();
  });

  test('the part Read the market in a table should show the table, then only that part', async () => {
    render(<TestApp at={stillTablePage}/>);

    await tablesTab.place();

    expect(await tablesTab.stillTable()).toBeVisible();
    expect(demosPage.part(stillTableTitle)).toBeVisible();
    expect(tablesTab.titleShown(storyTitle)).not.toBeInTheDocument();
    expect(tablesTab.exhibitShown(liveExhibitName)).not.toBeInTheDocument();
  });

  test('the part Read the market in a table should link each file of the React build’s working code to that file on GitHub',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);

      expect(listings.workingCode(await tablesTab.region(standingStill))).toEqual([
        ['StillTable/StillTable.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTable.tsx'],
        ['StillTable/useNumberCells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/useNumberCells.ts'],
        ['Tables/pressedNumber/numberCells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/numberCells.ts'],
        ['Tables/pressedNumber/pressedNumber.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/pressedNumber.ts'],
        ['StillTable/usePressedNumber.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/usePressedNumber.ts'],
        ['NumberNote/NumberNote.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/NumberNote.tsx'],
        ['NumberNote/spokenWords.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/spokenWords.ts'],
        ['NumberNote/spokenWordsContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/spokenWordsContext.ts'],
        ['NumberNote/useSpokenWords.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/useSpokenWords.ts'],
        ['StillTableBuild/useMarketSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/useMarketSnapshot.ts'],
        ['StillTable/useTableSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/useTableSnapshot.ts'],
        ['StillTable/tableSnapshotContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/tableSnapshotContext.ts'],
        ['StillTable/marketSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/marketSnapshot.ts'],
        ['components/market/recentTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/recentTrades.ts'],
        ['market/lookbacks/tradeTotals.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/tradeTotals.ts'],
        ['market/lookbacks/cells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/cells.ts'],
        ['StillTable/numberSets.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/numberSets.ts'],
        ['StillTableBuild/StillTableBuild.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/StillTableBuild.tsx'],
        ['Tables/builds/marketRefusal.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/marketRefusal.ts'],
        ['Tables/stillTablePart/ColumnWidthsChoice.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/ColumnWidthsChoice.tsx'],
        ['Tables/stillTablePart/NumbersChoice.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/NumbersChoice.tsx'],
        ['Tables/frame/readerChoicesContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/readerChoicesContext.ts'],
        ['Tables/stillTablePart/ChosenStillTable.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/ChosenStillTable.tsx'],
        ['Tables/frame/useReaderChoices.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/useReaderChoices.ts'],
        ['Tables/builds/TableBuild.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TableBuild.css'],
        ['Tables/TableRoom.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableRoom.css'],
        ['Tables/StillTableSizing.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/StillTableSizing.css'],
        ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
      ]);
    });

  test('the part Read the market in a table should link each file of the vanilla build’s working code to that file on GitHub',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla')}/>);

      expect(listings.workingCode(await tablesTab.region(standingStill))).toEqual([
        ['StillTable/vanilla/still-table.html', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/still-table.html'],
        ['StillTable/vanilla/still.main.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/still.main.ts'],
        ['StillTable/vanilla/stillTableAssembly.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/stillTableAssembly.ts'],
        ['StillTable/vanilla/marketFill.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/marketFill.ts'],
        ['StillTable/vanilla/framedFill.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/framedFill.ts'],
        ['Tables/framesPage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/framesPage.ts'],
        ['StillTable/vanilla/pressedCells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/pressedCells.ts'],
        ['Tables/pressedNumber/numberCells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/numberCells.ts'],
        ['Tables/pressedNumber/pressedNumber.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/pressedNumber.ts'],
        ['Tables/pressedNumber/numberPressedMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/numberPressedMessage.ts'],
        ['Tables/pressedNumber/numberSaidMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/pressedNumber/numberSaidMessage.ts'],
        ['Tables/frame/useFrameMessages.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/useFrameMessages.ts'],
        ['StillTableBuild/FrameNumberNote.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/FrameNumberNote.tsx'],
        ['StillTable/usePressedNumber.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/usePressedNumber.ts'],
        ['NumberNote/NumberNote.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/NumberNote.tsx'],
        ['NumberNote/spokenWords.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/spokenWords.ts'],
        ['NumberNote/spokenWordsContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/spokenWordsContext.ts'],
        ['NumberNote/useSpokenWords.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/StillTableBuild/NumberNote/useSpokenWords.ts'],
        ['Tables/builds/marketRefusal.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/marketRefusal.ts'],
        ['StillTable/vanilla/shownNumbers.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/vanilla/shownNumbers.ts'],
        ['components/store/store.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/store/store.ts'],
        ['Tables/stillTablePart/ColumnWidthsChoice.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/ColumnWidthsChoice.tsx'],
        ['Tables/stillTablePart/NumbersChoice.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/NumbersChoice.tsx'],
        ['Tables/frame/readerChoicesContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/readerChoicesContext.ts'],
        ['Tables/stillTablePart/ChosenStillTable.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/stillTablePart/ChosenStillTable.tsx'],
        ['Tables/frame/useReaderChoices.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/useReaderChoices.ts'],
        ['TableFrame/TableFrame.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx'],
        ['TableFrame/useFrameHearing.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts'],
        ['TableFrame/useFrameTelling.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts'],
        ['Tables/readerChoices/choicesMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/readerChoices/choicesMessage.ts'],
        ['Tables/readerChoices/choicesAppliedMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/readerChoices/choicesAppliedMessage.ts'],
        ['Demos/readerSettings/readerSettings.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/readerSettings/readerSettings.ts'],
        ['StillTable/marketSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/marketSnapshot.ts'],
        ['components/market/recentTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/recentTrades.ts'],
        ['market/lookbacks/tradeTotals.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/tradeTotals.ts'],
        ['market/lookbacks/cells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/cells.ts'],
        ['StillTable/numberSets.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/numberSets.ts'],
        ['StillTable/tableSnapshotContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/tableSnapshotContext.ts'],
        ['Tables/builds/TableBuild.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TableBuild.css'],
        ['Tables/TableRoom.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableRoom.css'],
        ['Tables/StillTableSizing.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/StillTableSizing.css'],
        ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
      ]);
    });

  test('the part Read the market in a table should show the React build’s listings when React is chosen', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);

    expect(listings.headings(await tablesTab.region(standingStill))).toEqual([
      'The table · press a number to hear it as a screen reader says it',
      'React · under each piece, what it means and when it runs',
      'CSS · under each piece, what it means and when it changes',
      'Script · under each piece, what it means and when it runs'
    ]);
  });

  test('the part Read the market in a table should show the vanilla build’s listings when vanilla is chosen',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla')}/>);

      expect(listings.headings(await tablesTab.region(standingStill))).toEqual([
        'The table · press a number to hear it as a screen reader says it',
        'HTML · under each piece, what it means and when it changes',
        'CSS · under each piece, what it means and when it changes',
        'Script · under each piece, what it means and when it runs'
      ]);
    });

  test('the part Read the market in a table should lead its React reader to the z-index part that teaches a component',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);

      expect(demosPage.linksTo(await tablesTab.region(standingStill), demosAt('z-index/why-the-popover-wins')))
        .toEqual([['Why the popover wins', demosAt('z-index/why-the-popover-wins')]]);
    });

  test('the part Read the market in a table should lead its React reader to the accordions part that teaches a class',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);

      expect(demosPage.linksTo(await tablesTab.region(standingStill), demosAt('accordions/a-box-remembers-the-fold')))
        .toHaveLength(1);
    });

  test('the part Read the market in a table should lead its vanilla reader to the accordions part that teaches a class',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla')}/>);

      expect(demosPage.linksTo(await tablesTab.region(standingStill), demosAt('accordions/a-box-remembers-the-fold')))
        .toHaveLength(1);
    });

  test('the part Read the market in a table should lead to Apple’s and Microsoft’s guides for reading a table aloud',
    async () => {
      render(<TestApp at={stillTablePage}/>);

      await tablesTab.place();

      expect(demosPage.signpost('Apple’s guide to tables in VoiceOver'))
        .toHaveAttribute('href', 'https://support.apple.com/guide/voiceover/webpage-tables-vo27958/mac');
      expect(demosPage.signpost('Microsoft’s Narrator guide'))
        .toHaveAttribute('href', expect.stringContaining('support.microsoft.com/en-us/windows/complete-guide-to-narrator'));
    });

  test('the part Read the market in a table should say its place among the parts', async () => {
    render(<TestApp at={stillTablePage}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 4 of 9');
  });

  test('the part Read the market in a table should head its page once, with its title', async () => {
    render(<TestApp at={stillTablePage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(stillTableTitle, 2)).toHaveLength(1);
    expect(tablesTab.titles(stillTableTitle)).toHaveLength(1);
  });

  test('the part Read the market in a table should lead back to the slices’ page and on to the part Watch the market live, by number and title, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous: 3. Slice the design into stories', demosAt('tables/the-slices', '?demos-world=vanilla')],
        ['Next: 5. Watch the market live', demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla')]
      ]);
    });

  test('the build chosen under the still table should carry into the next part', async () => {
    render(<TestApp at={stillTablePage}/>);
    await tablesTab.pick('Vanilla');
    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('tables/the-still-table', '?demos-world=vanilla')));

    await partFoot.follow('Next: 5. Watch the market live');

    expect(await demosPage.findTitle(liveTableTitle)).toBeVisible();
    expect(appAddress.shown()).toBe(demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla'));
  });

  test('the tables tab should lead to the part Read the market in a table instead of showing it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.partLink(stillTableTitle);

    expect(tablesTab.titleShown(stillStoryWords)).not.toBeInTheDocument();
  });

  test('should title the part Read the market in a table with its tab', async () => {
    render(<TestApp at={stillTablePage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('the part Watch the market live should name its section by its title', async () => {
    render(<TestApp at={liveTablePage}/>);

    await tablesTab.place();

    expect(demosPage.part(liveTableTitle)).toBeVisible();
  });

  test('the part Watch the market live should say its place among the parts', async () => {
    render(<TestApp at={liveTablePage}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 5 of 9');
  });

  test('the part Watch the market live should head its page once, with its title', async () => {
    render(<TestApp at={liveTablePage}/>);

    await tablesTab.place();

    expect(tablesTab.titles(liveTableTitle, 2)).toHaveLength(1);
    expect(tablesTab.titles(liveTableTitle)).toHaveLength(1);
  });

  test('the part Watch the market live should lead back to the part Read the market in a table and on to the first tutorial, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous: 4. Read the market in a table', demosAt('tables/the-still-table', '?demos-world=vanilla')],
        ['Next: 6. Move a column', demosAt('tables/column', '?demos-world=vanilla')]
      ]);
    });

  test('the tables tab should lead to the part Watch the market live instead of showing it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.partLink(liveTableTitle);

    expect(tablesTab.exhibitShown(liveExhibitName)).not.toBeInTheDocument();
  });

  test('the part Watch the market live should link each file of the React build’s working code to that file on GitHub',
    async () => {
      render(<TestApp at={demosAt('tables/the-live-table-and-the-store', '?demos-world=react')}/>);

      expect(listings.workingCode(await tablesTab.region(liveTableTitle))).toEqual([
        ['LiveTableBuild/LiveTableBuild.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/LiveTableBuild.tsx'],
        ['LiveTableBuild/tradesSource/StoreTradesProvider.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/StoreTradesProvider.tsx'],
        ['LiveTableBuild/tradesSource/tradesFactsContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/tradesFactsContext.ts'],
        ['LiveTableBuild/tradesSource/useTradesFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/useTradesFacts.ts'],
        ['Tables/tradesFacts/tradesFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/tradesFacts/tradesFacts.ts'],
        ['TableFigure/TableFigure.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableFigure/TableFigure.tsx'],
        ['LiveTable/LiveTable.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTable.tsx'],
        ['TradePath/TradePath.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/TradePath.tsx'],
        ['TradePath/tradePathSteps.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/tradePathSteps.ts'],
        ['LiveTableBuild/TradesHeldCount.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradesHeldCount.tsx'],
        ['Tables/builds/DirectionWord.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/DirectionWord.tsx'],
        ['StillTable/useTableSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/useTableSnapshot.ts'],
        ['StillTable/tableSnapshotContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/tableSnapshotContext.ts'],
        ['Demos/LiveMarket.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/LiveMarket.tsx'],
        ['Trading/Trading.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/Trading/Trading.tsx'],
        ['Trading/useExchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/Trading/useExchange.ts'],
        ['Trading/marketContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/Trading/marketContext.ts'],
        ['LiveTableBuild/useLiveSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/useLiveSnapshot.ts'],
        ['Trading/useMarketRead.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/Trading/useMarketRead.ts'],
        ['StillTable/marketSnapshot.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/StillTable/marketSnapshot.ts'],
        ['components/market/marketActions.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketActions.ts'],
        ['components/market/exchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/exchange.ts'],
        ['components/market/frameBatch.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/frameBatch.ts'],
        ['components/market/liveTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/liveTrades.ts'],
        ['components/market/recentTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/recentTrades.ts'],
        ['components/market/marketSlice.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketSlice.ts'],
        ['components/market/marketStore.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketStore.ts'],
        ['market/lookbacks/heldTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/heldTrades.ts'],
        ['components/market/marketReads.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketReads.ts'],
        ['market/lookbacks/tradeTotals.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/tradeTotals.ts'],
        ['market/lookbacks/cells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/cells.ts'],
        ['components/market/counts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/counts.ts'],
        ['Tables/builds/TableBuild.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TableBuild.css'],
        ['Tables/TableRoom.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableRoom.css'],
        ['Tables/builds/TickedCell.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TickedCell.css'],
        ['TableFigure/TableFigure.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableFigure/TableFigure.css'],
        ['TradePath/TradePath.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/TradePath.css'],
        ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
      ]);
    });

  test('the part Watch the market live should link each file of the vanilla build’s working code to that file on GitHub',
    async () => {
      render(<TestApp at={demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla')}/>);

      expect(listings.workingCode(await tablesTab.region(liveTableTitle))).toEqual([
        ['LiveTableBuild/LiveTableBuild.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/LiveTableBuild.tsx'],
        ['LiveTableBuild/tradesSource/FrameTradesProvider.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/FrameTradesProvider.tsx'],
        ['LiveTableBuild/tradesSource/tradesFactsContext.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/tradesFactsContext.ts'],
        ['LiveTableBuild/tradesSource/useTradesFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/tradesSource/useTradesFacts.ts'],
        ['Tables/tradesFacts/tradesFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/tradesFacts/tradesFacts.ts'],
        ['Tables/tradesFacts/tradesHeldMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/tradesFacts/tradesHeldMessage.ts'],
        ['Tables/tradesFacts/tradesAskedMessage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/tradesFacts/tradesAskedMessage.ts'],
        ['TableFrame/TableFrame.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/TableFrame.tsx'],
        ['TableFrame/useFrameHearing.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/useFrameHearing.ts'],
        ['TableFrame/useFrameTelling.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/TableFrame/useFrameTelling.ts'],
        ['Tables/frame/useFrameMessages.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/useFrameMessages.ts'],
        ['Tables/frame/FrameFactsProvider.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/FrameFactsProvider.tsx'],
        ['Tables/frame/frameFactsChange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/frameFactsChange.ts'],
        ['Tables/frame/frameFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/frameFacts.ts'],
        ['Tables/frame/useFrameFacts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/useFrameFacts.ts'],
        ['TableFigure/TableFigure.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableFigure/TableFigure.tsx'],
        ['TradePath/TradePath.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/TradePath.tsx'],
        ['TradePath/tradePathSteps.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/tradePathSteps.ts'],
        ['LiveTableBuild/TradesHeldCount.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradesHeldCount.tsx'],
        ['LiveTable/vanilla/live-table.html', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/vanilla/live-table.html'],
        ['LiveTable/vanilla/live.main.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/vanilla/live.main.ts'],
        ['LiveTable/vanilla/liveFill.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/vanilla/liveFill.ts'],
        ['Tables/framesPage.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/framesPage.ts'],
        ['vanilla/tableBehavior/numberCell.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/frame/vanilla/tableBehavior/numberCell.ts'],
        ['components/market/marketActions.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketActions.ts'],
        ['components/market/exchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/exchange.ts'],
        ['components/market/frameBatch.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/frameBatch.ts'],
        ['components/market/liveTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/liveTrades.ts'],
        ['components/market/recentTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/recentTrades.ts'],
        ['components/market/marketSlice.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketSlice.ts'],
        ['components/market/marketStore.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketStore.ts'],
        ['market/lookbacks/heldTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/heldTrades.ts'],
        ['components/market/marketReads.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketReads.ts'],
        ['market/lookbacks/tradeTotals.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/tradeTotals.ts'],
        ['market/lookbacks/cells.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/lookbacks/cells.ts'],
        ['components/market/counts.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/counts.ts'],
        ['Tables/builds/marketRefusal.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/marketRefusal.ts'],
        ['LiveTable/vanilla/marketTrouble.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/vanilla/marketTrouble.ts'],
        ['Tables/builds/TableBuild.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TableBuild.css'],
        ['Tables/TableRoom.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableRoom.css'],
        ['Tables/builds/TickedCell.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/TickedCell.css'],
        ['TableFigure/TableFigure.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/TableFigure/TableFigure.css'],
        ['TradePath/TradePath.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/builds/LiveTable/LiveTableBuild/TradePath/TradePath.css'],
        ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
      ]);
    });

  test('the part Watch the market live should say how React follows the store, and when', async () => {
    render(<TestApp at={liveTablePage}/>);

    await tablesTab.place();

    expect(listings.steps(listings.headed(demosPage.part(liveTableTitle), listingHeadings.script)))
      .toContainEqual(['How React follows the store', 'Runs when the page arrives, and again each time the state changes.']);
  });

  test('going Back from the charts part it links to should bring the reader to the part Watch the market live',
    async () => {
      const vanillaLiveTablePage = `${liveTablePage}?demos-world=vanilla`;
      render(<TestApp cameFrom="/" at={vanillaLiveTablePage}/>);
      await tablesTab.follow('Charts part 2');
      await waitFor(() => expect(appAddress.shown()).toBe(`${chartPageAt('open-a-socket')}?demos-world=vanilla`));

      await appAddress.back();

      await waitFor(() => expect(appAddress.shown()).toBe(vanillaLiveTablePage));
      expect(await demosPage.findTitle(liveTableTitle)).toBeVisible();
    });

  test('should title the part Watch the market live with its tab', async () => {
    render(<TestApp at={liveTablePage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });
});

describe('a link saved to a story when it was on the tables tab', () => {
  test('should open the part Read the market in a table', async () => {
    const old = demosAt('tables', '?living=still');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(stillTablePage);
    expect(await tablesTab.stillTableFramedBy(standingStill)).toBeInTheDocument();
  });

  test('should open the part Read the market in a table in one move, without the drag sort tab’s retired pace', async () => {
    const old = `${demosAt('tables', '?demos-pace=lazy')}#living-still-story`;
    const page = freshBrowser().tab();
    render(<TestApp at={old} page={page}/>);

    await waitFor(() => expect(appAddress.shown()).toBe(stillTablePage));

    expect(page.cameThrough()).toEqual([old, stillTablePage]);
  });

  test('should open the part Watch the market live when it names the flow story, in the build the address carries',
    async () => {
      const old = demosAt('tables', '?world=vanilla&living=flow');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla'));
    });

  test('should open the part Watch the market live when it names the store story', async () => {
    const old = demosAt('tables', '?living=store');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(liveTablePage);
  });

  test('should open the part Watch the market live when it names both its stories', async () => {
    const old = demosAt('tables', '?living=flow%2Cstore');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(liveTablePage);
  });

  test('should open the page of the story it names first when it names stories on two pages', async () => {
    const old = demosAt('tables', '?living=store%2Cstill');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(liveTablePage);
  });

  test('should open the page a saved link to a story points at, without a place that page lacks', async () => {
    const old = demosAt('tables', '?living=flow');
    render(<TestApp at={`${old}#living-flow-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(liveTablePage);
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the part Watch the market live at its top when a saved link points at the store story', async () => {
    const old = demosAt('tables', '?living=store');
    render(<TestApp at={`${old}#living-store-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(liveTablePage);
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the part Watch the market live at its top when a link to its page points at the store story', async () => {
    render(<TestApp at={`${liveTablePage}#living-store-story`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(tablesTab.titles('Watch the market live', 2)).toHaveLength(1);
  });

  test('should open the page of the story its place points to, whatever story it names, without a place that page lacks',
    async () => {
      const old = demosAt('tables', '?living=flow');
      render(<TestApp at={`${old}#living-still-story`}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(stillTablePage);
      expect(appAddress.fragment()).toBe('');
    });

  test('should open the page of the story its place points to, over the tutorial it names', async () => {
    const old = demosAt('tables', '?tut=menu&living=still');
    render(<TestApp at={`${old}#living-still-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(stillTablePage);
  });

  test('should carry the reader’s desk on to the tutorial it names, with the desk’s commas plain', async () => {
    const old = demosAt('tables', '?tut=menu&charts=candles,price');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu', '?demos-charts=candles,price'));
  });

  test('should land on the slices’ heading, where the features are listed, when it points to their station', async () => {
    const old = demosAt('tables', '?world=vanilla&living=still');
    render(<TestApp at={`${old}#station-6`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-slices', '?demos-world=vanilla'));
    expect(appAddress.fragment()).toBe('#the-slices-heading');
  });

  test('should land on the slices’ heading when a saved address points to the features the tab once held', async () => {
    const old = demosAt('tables');
    render(<TestApp at={`${old}#features-asked-for`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-slices'));
    expect(appAddress.fragment()).toBe('#the-slices-heading');
  });

  test('should open the part page of a build station it points to, with the dials', async () => {
    const old = demosAt('tables', '?world=vanilla');
    render(<TestApp at={`${old}#station-2`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-sketch', '?demos-world=vanilla'));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the need and its clues when it points to station 1', async () => {
    const old = demosAt('tables');
    render(<TestApp at={`${old}#station-1`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-need-and-its-clues'));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the slices when it points to station 3', async () => {
    const old = demosAt('tables');
    render(<TestApp at={`${old}#station-3`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-slices'));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the still table when it points to station 4', async () => {
    const old = demosAt('tables');
    render(<TestApp at={`${old}#station-4`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-still-table'));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the page of the story its place points to, when it names stories on two pages', async () => {
    const old = demosAt('tables', '?living=flow%2Cstill');
    render(<TestApp at={`${old}#living-still-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(stillTablePage);
  });

  test('should stay on the tables tab when it names no story a page tells, and leave the name behind', async () => {
    const old = demosAt('tables', '?living=nowhere');
    render(<TestApp at={old}/>);

    await tablesTab.partLink(liveTableTitle);
    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables'));
  });
});

describe('a part page reached by a link saved with a story or a tutorial in its address', () => {
  test('should stay on its own page when the address names a story, and leave the story behind', async () => {
    const saved = demosAt('tables/the-need-and-its-clues', '?world=vanilla&living=still');
    render(<TestApp at={saved}/>);

    expect(await appAddress.movedOnFrom(saved)).toBe(demosAt('tables/the-need-and-its-clues', '?demos-world=vanilla'));
  });

  test('should stay on its own page when the address names a tutorial, and leave the tutorial behind', async () => {
    const saved = demosAt('tables/the-need-and-its-clues', '?world=vanilla&tut=menu');
    render(<TestApp at={saved}/>);

    expect(await appAddress.movedOnFrom(saved)).toBe(demosAt('tables/the-need-and-its-clues', '?demos-world=vanilla'));
  });

  test('a link from a page reached by an address naming a story should lead on to the tab and the next part',
    async () => {
      render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&living=still')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous tab: Charts', demosAt('charts', '?demos-world=vanilla')],
        ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?demos-world=vanilla')]
      ]);
    });

  test('should lead on with everything the address holds, the gallery’s choices too', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&gallery-tab=harvard&gallery-page=2')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous tab: Charts', demosAt('charts', '?demos-world=vanilla&gallery-tab=harvard&gallery-page=2')],
      ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?demos-world=vanilla&gallery-tab=harvard&gallery-page=2')]
    ]);
  });

  test('a link from a page reached by an address naming a tutorial should lead on to the tab and the next part',
    async () => {
      render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&tut=menu')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous tab: Charts', demosAt('charts', '?demos-world=vanilla')],
        ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?demos-world=vanilla')]
      ]);
    });
});
