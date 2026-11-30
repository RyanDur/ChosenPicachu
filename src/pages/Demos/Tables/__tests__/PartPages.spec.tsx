import {render, waitFor} from '@testing-library/react';
import {not} from '@ryandur/sand';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {demoPage, demosAt, demoTabs, pageFoot} from '@pages/Demos/__test_support';
import {aggregations, tablesTab} from '@pages/Demos/Tables/__test_support';
import {explanation, listings, recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {titleAbove} from '@__test_support/title-above';

const theNeed = 'Start with the need';
const theNeedsPage = demosAt('tables/the-need-and-its-clues');
const theSketch = 'Sketch a design from the need';
const theSketchsPage = demosAt('tables/the-sketch');
const unanswered = 'what a design cannot tell us';
const settled = 'what the sketch settles';
const theSketchDrawn = 'The sketch: periods down the side, measures across the top';
const theSlices = 'Slice the design into stories';
const theSlicesPage = demosAt('tables/the-slices');
const theStillTable = 'Read the market in a table';
const theStillStory = 'The trader can read the market in a table';
const theStillTablesPage = demosAt('tables/the-still-table');
const theStory = 'The trader can watch the live market over lookbacks they arrange';
const theLiveTable = 'Watch the market live';
const theFlowStory = 'The trader can watch the market live, one lookback beside another';
const theStoreStory = 'The page is a store, and so is the table';
const theLiveTablesPage = demosAt('tables/the-live-table-and-the-store');
const keptByAStore = 'The table, kept current by a store';

describe('the live table’s exhibit', () => {
  test('should frame the live table on the tables tab as the table kept current by a store', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await aggregations.framedBy(keptByAStore)).toBeInTheDocument();
  });

  test('should frame the live table on a part page as the table kept current by a store', async () => {
    render(<TestApp at={theNeedsPage}/>);

    expect(await aggregations.framedBy(keptByAStore)).toBeInTheDocument();
  });

  test('should frame the sketch on its page as a sketch of periods and measures', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await tablesTab().drawnSketch(theSketchDrawn)).toBeInTheDocument();
  });
});

describe('the tables tab’s parts, each on its own page', () => {
  test('the need’s page opens with the tab’s own opening, above the part’s title', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(tablesTab().tabsOpening()).toBeVisible();
    expect(tablesTab().tabsOpeningLeads(theNeed)).toBe(true);
  });

  test('the tab’s own opening on the need’s page stands outside the part, so the part opens with its own title', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(tablesTab().tabsOpeningInPart(theNeed)).toBe(false);
  });

  test('the sketch’s page leaves the tab’s own opening to the need’s page', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().tabsOpening()).not.toBeInTheDocument();
  });

  test('following the need from the tables tab opens its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().followPart(theNeed);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(theNeedsPage);
    expect(await tablesTab().place()).toBeVisible();
    expect(tablesTab().whatTheTraderToldShown()).toBeVisible();
  });

  test('the need’s page shows the live table, then only the need', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(aggregations.card()).toBeVisible();
    expect(tablesTab().wordsQuoted()).toHaveLength(6);
    expect(tablesTab().titleShown('Sketch a design from the need')).not.toBeInTheDocument();
  });

  test('the need’s page quotes each need’s words from what the trader said', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();
    const said = tablesTab().traderSaid().textContent;
    const phrases = tablesTab().wordsQuoted().map(words => (words.textContent ?? '').replace(/^“|”$/g, ''));

    expect(phrases.filter(phrase => not(said.includes(phrase)))).toEqual([]);
  });

  test('no need on the need’s page names a table or any other element', async () => {
    const elements =
      /\b(elements?|tables?|columns?|rows?|cells?|headers?|lists?|grids?|charts?|menus?|buttons?|links?|dialogs?|inputs?|forms?)\b/i;
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(tablesTab().needsStated().map(need => need.textContent).filter(need => elements.test(need))).toEqual([]);
  });

  test('the need’s page says its place among the parts', async () => {
    render(<TestApp at={theNeedsPage}/>);

    expect(await tablesTab().place()).toHaveTextContent('Tables · part 1 of 9');
  });

  test('the need’s page heads the need once, as its title', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(theNeed, 2)).toHaveLength(1);
    expect(tablesTab().titles(theNeed)).toHaveLength(1);
  });

  test('the need’s page links each tab it builds on to that tab', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToTabsIn(tablesTab().buildsOn())).toEqual([
      ['charts tab', demosAt('charts')],
      ['drag sort tab', demosAt('drag-and-drop')],
      ['z-index tab', demosAt('z-index')],
      ['accordions tab', demosAt('accordions')]
    ]);
  });

  test('the need’s page links the z-index part that reads needs out of what someone said', async () => {
    render(<TestApp at={theNeedsPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToPageIn(tablesTab().buildsOn(), demosAt('z-index/lets-build-this-feature')))
      .toEqual([['Let’s build this feature', demosAt('z-index/lets-build-this-feature')]]);
  });

  test('the build chosen on the tables tab carries into the part it opens', async () => {
    render(<TestApp at={demosAt('tables', '?world=vanilla')}/>);

    await tablesTab().followPart(theNeed);

    expect(await appAddress.movedOnFrom(demosAt('tables', '?world=vanilla'))).toBe(demosAt('tables/the-need-and-its-clues', '?world=vanilla'));
  });

  test('the need’s page leads back to the charts tab and on to the sketch’s page, by number and title, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Charts', demosAt('charts', '?world=vanilla')],
      ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?world=vanilla')]
    ]);
  });

  test('the tables tab leads to the need’s page instead of showing what the trader told us', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().partLink(theNeed);

    expect(tablesTab().whatTheTraderToldShown()).not.toBeInTheDocument();
  });

  test('should title the need’s page with its tab', async () => {
    render(<TestApp at={theNeedsPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('should keep Tables as the current tab on the need’s page', async () => {
    render(<TestApp at={theNeedsPage}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Tables']);
  });

  test('following the sketch from the tables tab opens its page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().followPart(theSketch);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(theSketchsPage);
    expect(await tablesTab().place()).toBeVisible();
    expect(tablesTab().titleShown(unanswered)).toBeVisible();
  });

  test('the sketch’s page shows the live table, then only the sketch', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(aggregations.card()).toBeVisible();
    expect(tablesTab().titleShown(unanswered)).toBeVisible();
    expect(tablesTab().whatTheTraderToldShown()).not.toBeInTheDocument();
    expect(tablesTab().titleShown('Slice the design into stories')).not.toBeInTheDocument();
  });

  test('the sketch’s table names its rows and columns', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(await tablesTab().sketchColumns(theSketchDrawn))
      .toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect((await tablesTab().sketchHeaders(theSketchDrawn)).rows).toHaveLength(5);
  });

  test('the sketch’s page says its place among the parts', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await tablesTab().place()).toHaveTextContent('Tables · part 2 of 9');
  });

  test('the sketch’s page heads the sketch once, as its title', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(theSketch, 2)).toHaveLength(1);
    expect(tablesTab().titles(theSketch)).toHaveLength(1);
  });

  test('the sketch’s page heads what a design cannot tell us one level under its title', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(unanswered, 3)).toHaveLength(1);
  });

  test('the sketch’s page sets out what we choose for each need, under the need, what we choose and why', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().designHeadings()).toEqual(['the need', 'what we choose', 'why']);
    expect(tablesTab().choices()).toHaveLength(7);
  });

  test('the sketch’s page says, under its name, that each need points to a piece of the design', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await demoPage.findSays('Each need points to a piece of the design.')).toBeVisible();
  });

  test('the sketch’s page makes its seven choices in the board’s order', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().choices().map(choice => choice.textContent)).toEqual([
      'A table.',
      'The cells rewrite themselves in place.',
      'A column moves by its header, with the pointer or the arrow keys.',
      'A row moves by its grip, with the pointer or the arrow keys.',
      'A menu on the column’s header.',
      'A handle on the column’s edge.',
      'No submit button and no reload.'
    ].map(choice => expect.stringContaining(choice)));
  });

  test('the sketch’s page says what the sketch settles: the measures, the periods, the precision and the density', async () => {
    render(<TestApp at={theSketchsPage}/>);

    const lines = explanation.runsIn(await explanation.part(settled));

    expect(lines.map(line => line.textContent)).toEqual([
      'Which measures: trades, buys, sells, volume, vwap and change.',
      'Which periods: this minute, the last 5 minutes, the last 15 minutes, this hour and the session.',
      'How much precision each number shows.',
      'How dense the table is.'
    ]);
  });

  test('the sketch’s page closes on the questions going back to the people asking for the feature', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await demoPage.findSays(/^These are questions for the people asking for the feature\./)).toBeVisible();
  });

  test('the sketch’s page chooses the table itself first', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(tablesTab().choices()[0]).toHaveTextContent(/A table\.$/);
  });

  test('the sketch’s page chooses moving a column and moving a row in rows of their own', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();
    const choices = tablesTab().choices().map(choice => choice.textContent);

    expect(choices.filter(choice => /A column moves by its header/.test(choice ?? ''))).toHaveLength(1);
    expect(choices.filter(choice => /A row moves by its grip/.test(choice ?? ''))).toHaveLength(1);
  });

  test('the sketch leaves every number’s cell empty', async () => {
    render(<TestApp at={theSketchsPage}/>);

    await tablesTab().place();

    expect(new Set(await tablesTab().sketchCells(theSketchDrawn))).toEqual(new Set(['']));
  });

  test('the sketch’s page puts what a design cannot tell us last among its headings', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await tablesTab().lastTitleIn(theSketch)).toBe(unanswered);
  });

  test('the sketch’s page holds what a design cannot tell us as a section of its own, its questions under its title', async () => {
    render(<TestApp at={theSketchsPage}/>);

    const [firstQuestion] = explanation.runsIn(await explanation.part(unanswered));

    expect(titleAbove(firstQuestion)).toBe(unanswered);
  });

  test('the sketch’s page leads back to the need’s page and on to the slices’ page, by number and title, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-sketch', '?world=vanilla')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 1. Start with the need', demosAt('tables/the-need-and-its-clues', '?world=vanilla')],
      ['Next: 3. Slice the design into stories', demosAt('tables/the-slices', '?world=vanilla')]
    ]);
  });

  test('the tables tab leads to the sketch’s page instead of showing the sketch', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().partLink(theSketch);

    expect(tablesTab().titleShown(unanswered)).not.toBeInTheDocument();
  });

  test('the tables tab gives the need its minutes, as 2 min', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().minutesOf(theNeed)).toHaveTextContent(/^2 min$/);
  });

  test('the tables tab gives the sketch its minutes, as 3 min', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().minutesOf(theSketch)).toHaveTextContent(/^3 min$/);
  });

  test('should title the sketch’s page with its tab', async () => {
    render(<TestApp at={theSketchsPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('following the slices from the tables tab opens their page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().followPart(theSlices);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(theSlicesPage);
    expect(await tablesTab().place()).toBeVisible();
    expect(demoPage.title(theStory)).toBeVisible();
  });

  test('the slices’ page shows the live table, then only the story and its slices', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab().place();

    expect(aggregations.card()).toBeVisible();
    expect(demoPage.title(theStory)).toBeVisible();
    expect(tablesTab().titleShown(unanswered)).not.toBeInTheDocument();
    expect(tablesTab().tableShown('the features')).not.toBeInTheDocument();
  });

  test('the slices’ page cites the z-index part that teaches a user story', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToPageIn(demoPage.part(theSlices), demosAt('z-index/lets-build-this-feature')))
      .toContainEqual(['Let’s build this feature', demosAt('z-index/lets-build-this-feature')]);
  });

  test('the slices’ page says its place among the parts', async () => {
    render(<TestApp at={theSlicesPage}/>);

    expect(await tablesTab().place()).toHaveTextContent('Tables · part 3 of 9');
  });

  test('the slices’ page heads the slices once, as its title', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(theSlices, 2)).toHaveLength(1);
    expect(tablesTab().titles(theSlices)).toHaveLength(1);
  });

  test('the slices’ page heads its story one level under its title', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles('The trader can watch the live market over lookbacks they arrange', 3)).toHaveLength(1);
  });

  test('the slices on their page point at the pages of the parts that build them, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-slices', '?world=vanilla')}/>);

    await tablesTab().place();

    expect(demoPage.sliceLinks()).toEqual([
      demosAt('tables/the-still-table', '?world=vanilla'),
      demosAt('tables/the-live-table-and-the-store', '?world=vanilla'),
      demosAt('tables/column', '?world=vanilla'),
      demosAt('tables/row', '?world=vanilla'),
      demosAt('tables/menu', '?world=vanilla'),
      demosAt('tables/resize', '?world=vanilla')
    ]);
  });

  test('the slices on their page name the part that builds each one', async () => {
    render(<TestApp at={demosAt('tables/the-slices')}/>);

    await tablesTab().place();

    expect(demoPage.sliceLinkNames()).toEqual(['part 4', 'part 5', 'part 6', 'part 7', 'part 8', 'part 9']);
  });

  test('the slices’ page leads back to the sketch’s page and on to the part Read the market in a table, by number and title, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-slices', '?world=vanilla')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?world=vanilla')],
      ['Next: 4. Read the market in a table', demosAt('tables/the-still-table', '?world=vanilla')]
    ]);
  });

  test('the tables tab leads to the slices’ page instead of showing the slices', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().partLink(theSlices);

    expect(tablesTab().titleShown(theStory)).not.toBeInTheDocument();
  });

  test('the tables tab gives the slices their minutes, as 2 min', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().minutesOf(theSlices)).toHaveTextContent(/^2 min$/);
  });

  test('should title the slices’ page with its tab', async () => {
    render(<TestApp at={theSlicesPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('following the part Read the market in a table from the tables tab opens its page with its story open', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().followPart(theStillTable);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(theStillTablesPage);
    await tablesTab().place();
    expect(recipeFolds.story(demoPage.part(theStillTable), theStillStory)).toHaveAttribute('open');
  });

  test('the part Read the market in a table names its section by its title', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(demoPage.part(theStillTable)).toBeVisible();
  });

  test('the part Read the market in a table names its steps for what they build', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await tablesTab().recipe('Read the market in a table')).toBeVisible();
  });

  test('the part Read the market in a table shows the live table, then only that part', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(aggregations.card()).toBeVisible();
    expect(demoPage.part(theStillTable)).toBeVisible();
    expect(tablesTab().titleShown(theStory)).not.toBeInTheDocument();
    expect(tablesTab().titleShown(theFlowStory)).not.toBeInTheDocument();
  });

  test('the part Read the market in a table glosses class with the accordions part that teaches it, in React', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToPageIn(await tablesTab().recipe('Read the market in a table'), demosAt('accordions/a-box-remembers-the-fold')))
      .toEqual([['A box remembers the fold, and a rule reads it', demosAt('accordions/a-box-remembers-the-fold')]]);
  });

  test('the part Read the market in a table glosses class with the accordions part that teaches it, in vanilla', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=vanilla')}/>);

    await tablesTab().place();

    expect(demoPage.linksToPageIn(await tablesTab().recipe('Read the market in a table'), demosAt('accordions/a-box-remembers-the-fold')))
      .toEqual([['A box remembers the fold, and a rule reads it', demosAt('accordions/a-box-remembers-the-fold')]]);
  });

  test('the part Read the market in a table cites the z-index part that defines a component', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToPageIn(await tablesTab().recipe('Read the market in a table'), demosAt('z-index/why-the-popover-wins')))
      .toEqual([['Why the popover wins', demosAt('z-index/why-the-popover-wins')]]);
  });

  test('the part Read the market in a table links each file of the React build’s working code to that file on GitHub', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=react')}/>);

    const recipe = await tablesTab().recipe('Read the market in a table');

    expect(listings.workingCode(recipe)).toEqual([
      ['EagerTable/EagerTable.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/Builds/EagerTable/EagerTable.tsx'],
      ['DragSortableTable/Column.tsx', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/DragSortableTable/Column.tsx'],
      ['Tables/Aggregations.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/Aggregations.css'],
      ['DragSortableTable/Table.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/DragSortableTable/Table.css'],
      ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
    ]);
  });

  test('the part Read the market in a table links each file of the vanilla build’s working code to that file on GitHub', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=vanilla')}/>);

    const recipe = await tablesTab().recipe('Read the market in a table');

    expect(listings.workingCode(recipe)).toEqual([
      ['Frame/table.html', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/Frame/table.html'],
      ['Tables/Aggregations.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/Aggregations.css'],
      ['DragSortableTable/Table.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/DragSortableTable/Table.css'],
      ['styles/surface.css', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/styles/surface.css']
    ]);
  });

  test('the part Read the market in a table shows the React build’s listings when React is chosen', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=react')}/>);

    const recipe = await tablesTab().recipe('Read the market in a table');

    expect(listings.headings(recipe)).toEqual([
      'React · under each piece, what it means and when it runs',
      'CSS · under each piece, what it means and when it changes'
    ]);
  });

  test('the part Read the market in a table shows the vanilla build’s listings when vanilla is chosen', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=vanilla')}/>);

    const recipe = await tablesTab().recipe('Read the market in a table');

    expect(listings.headings(recipe)).toEqual([
      'HTML · under each piece, what it means and when it changes',
      'CSS · under each piece, what it means and when it changes'
    ]);
  });

  test('the part Read the market in a table says its place among the parts', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await tablesTab().place()).toHaveTextContent('Tables · part 4 of 9');
  });

  test('the part Read the market in a table heads its page once, with its title', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(theStillTable, 2)).toHaveLength(1);
    expect(tablesTab().titles(theStillTable)).toHaveLength(1);
  });

  test('the part Read the market in a table leads back to the slices’ page and on to the part Watch the market live, by number and title, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?world=vanilla')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 3. Slice the design into stories', demosAt('tables/the-slices', '?world=vanilla')],
      ['Next: 5. Watch the market live', demosAt('tables/the-live-table-and-the-store', '?world=vanilla')]
    ]);
  });

  test('the tables tab leads to the part Read the market in a table instead of showing it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().partLink(theStillTable);

    expect(tablesTab().titleShown(theStillStory)).not.toBeInTheDocument();
  });

  test('should title the part Read the market in a table with its tab', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('following the part Watch the market live from the tables tab opens its page with both its stories open', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().followPart(theLiveTable);

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(theLiveTablesPage);
    await tablesTab().place();
    expect(recipeFolds.story(demoPage.part(theLiveTable), theFlowStory)).toHaveAttribute('open');
    expect(recipeFolds.story(demoPage.part(theLiveTable), theStoreStory)).toHaveAttribute('open');
  });

  test('the part Read the market in a table draws its story open at its own address', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await tablesTab().place();

    expect(recipeFolds.story(demoPage.part(theStillTable), theStillStory)).toHaveAttribute('open');
  });

  test('the part Watch the market live draws both its stories open at its own address', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    await tablesTab().place();

    const live = demoPage.part(theLiveTable);
    expect(recipeFolds.story(live, theFlowStory)).toHaveAttribute('open');
    expect(recipeFolds.story(live, theStoreStory)).toHaveAttribute('open');
  });

  test('the part Watch the market live names its section by its title', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    await tablesTab().place();

    expect(demoPage.part(theLiveTable)).toBeVisible();
  });

  test('the part Watch the market live names its steps for what they build', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    expect(await tablesTab().recipe('Watch the market live')).toBeVisible();
  });

  test('the part Watch the market live shows the live table, then only that part', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    await tablesTab().place();

    expect(aggregations.card()).toBeVisible();
    const live = demoPage.part(theLiveTable);
    expect(recipeFolds.story(live, theFlowStory)).toBeInTheDocument();
    expect(recipeFolds.story(live, theStoreStory)).toBeInTheDocument();
    expect(tablesTab().titleShown(theStillStory)).not.toBeInTheDocument();
    expect(tablesTab().tableShown('the features')).not.toBeInTheDocument();
  });

  test('the part Watch the market live links each term it glosses, and each tab it names, to that tab', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    await tablesTab().place();

    expect(demoPage.linksToTabsIn(await tablesTab().recipe('Watch the market live'))).toEqual([
      ['charts tab', demosAt('charts')]
    ]);
  });

  test('the part Watch the market live tells its stories in the html world', async () => {
    render(<TestApp at={demosAt('tables/the-live-table-and-the-store', '?world=vanilla')}/>);

    expect(await demoPage.findTitle(theFlowStory)).toBeInTheDocument();
  });

  test('the part Watch the market live says its place among the parts', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    expect(await tablesTab().place()).toHaveTextContent('Tables · part 5 of 9');
  });

  test('the part Watch the market live heads its page once, with its title', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    await tablesTab().place();

    expect(tablesTab().titles(theLiveTable, 2)).toHaveLength(1);
    expect(tablesTab().titles(theLiveTable)).toHaveLength(1);
  });

  test('the part Watch the market live leads back to the part Read the market in a table and on to the first tutorial, with the build carried', async () => {
    render(<TestApp at={demosAt('tables/the-live-table-and-the-store', '?world=vanilla')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 4. Read the market in a table', demosAt('tables/the-still-table', '?world=vanilla')],
      ['Next: 6. Move a column', demosAt('tables/column', '?world=vanilla')]
    ]);
  });

  test('the tables tab leads to the part Watch the market live instead of showing it', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab().partLink(theLiveTable);

    expect(tablesTab().titleShown(theFlowStory)).not.toBeInTheDocument();
  });

  test('the tables tab gives the part Watch the market live its minutes, as 12 min', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    expect(await tablesTab().minutesOf(theLiveTable)).toHaveTextContent(/^12 min$/);
  });

  test('should title the part Watch the market live with its tab', async () => {
    render(<TestApp at={theLiveTablesPage}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });
});

describe('a link saved to a story when it was on the tables tab', () => {
  test('should open the part Read the market in a table with its story open', async () => {
    const old = demosAt('tables', '?living=still');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theStillTablesPage);
    await tablesTab().place();
    expect(recipeFolds.story(demoPage.part(theStillTable), theStillStory)).toHaveAttribute('open');
  });

  test('should open the part Watch the market live with the flow story open, in the build the address carries', async () => {
    const old = demosAt('tables', '?world=vanilla&living=flow');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-live-table-and-the-store', '?world=vanilla'));
    await tablesTab().place();
    expect(recipeFolds.story(demoPage.part(theLiveTable), theFlowStory)).toHaveAttribute('open');
  });

  test('should open the part Watch the market live with the store story open', async () => {
    const old = demosAt('tables', '?living=store');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theLiveTablesPage);
    await tablesTab().place();
    expect(recipeFolds.story(demoPage.part(theLiveTable), theStoreStory)).toHaveAttribute('open');
  });

  test('should open the part Watch the market live with both its stories open when it names them both', async () => {
    const old = demosAt('tables', '?living=flow%2Cstore');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theLiveTablesPage);
    await tablesTab().place();
    const live = demoPage.part(theLiveTable);
    expect(recipeFolds.story(live, theFlowStory)).toHaveAttribute('open');
    expect(recipeFolds.story(live, theStoreStory)).toHaveAttribute('open');
  });

  test('should open the page of the story it names first when it names stories on two pages', async () => {
    const old = demosAt('tables', '?living=store%2Cstill');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theLiveTablesPage);
  });

  test('should land on the story a saved link points at, on the story’s page', async () => {
    const old = demosAt('tables', '?living=flow');
    render(<TestApp at={`${old}#living-flow-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theLiveTablesPage);
    await tablesTab().place();
    const flow = recipeFolds.story(demoPage.part(theLiveTable), theFlowStory);
    await waitFor(() => expect(recipeFolds.itemOf(flow)).toHaveFocus());
    expect(appAddress.fragment()).toBe('#living-flow-story');
  });

  test('should open the page of the story its place points to, whatever story it names', async () => {
    const old = demosAt('tables', '?living=flow');
    render(<TestApp at={`${old}#living-still-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theStillTablesPage);
    expect(appAddress.fragment()).toBe('#living-still-story');
  });

  test('should open the page of the story its place points to, over the tutorial it names', async () => {
    const old = demosAt('tables', '?tut=menu&living=still');
    render(<TestApp at={`${old}#living-still-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theStillTablesPage);
  });

  test('should carry the reader’s desk on to the tutorial it names, with the desk’s commas plain', async () => {
    const old = demosAt('tables', '?tut=menu&charts=candles,price');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu', '?charts=candles,price'));
  });

  test('should land at the features on the tables tab when it points to their station, without the story', async () => {
    const old = demosAt('tables', '?world=vanilla&living=still');
    render(<TestApp at={`${old}#station-6`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables', '?world=vanilla'));
    expect(appAddress.fragment()).toBe('#features-asked-for');
  });

  test('should open the part page of a build station it points to, with the dials', async () => {
    const old = demosAt('tables', '?world=vanilla');
    render(<TestApp at={`${old}#station-2`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/the-sketch', '?world=vanilla'));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open the page of the story its place points to, when it names stories on two pages', async () => {
    const old = demosAt('tables', '?living=flow%2Cstill');
    render(<TestApp at={`${old}#living-still-story`}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(theStillTablesPage);
  });

  test('should stay on the tables tab when it names no story a page tells', async () => {
    const old = demosAt('tables', '?living=nowhere');
    render(<TestApp at={old}/>);

    await tablesTab().partLink(theLiveTable);
    expect(appAddress.shown()).toBe(old);
  });
});

describe('a part page reached by a link saved with a story or a tutorial in its address', () => {
  test('should stay on its own page when the address names a story', async () => {
    const saved = demosAt('tables/the-need-and-its-clues', '?world=vanilla&living=still');
    render(<TestApp at={saved}/>);

    await pageFoot.leadsOn();

    expect(appAddress.shown()).toBe(saved);
  });

  test('should stay on its own page when the address names a tutorial', async () => {
    const saved = demosAt('tables/the-need-and-its-clues', '?world=vanilla&tut=menu');
    render(<TestApp at={saved}/>);

    await pageFoot.leadsOn();

    expect(appAddress.shown()).toBe(saved);
  });

  test('should lead on without the story the address names', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&living=still')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Charts', demosAt('charts', '?world=vanilla')],
      ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?world=vanilla')]
    ]);
  });

  test('should lead on with the dials alone, leaving another tab’s story behind', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&graph=price')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Charts', demosAt('charts', '?world=vanilla')],
      ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?world=vanilla')]
    ]);
  });

  test('should lead on without the tutorial the address names', async () => {
    render(<TestApp at={demosAt('tables/the-need-and-its-clues', '?world=vanilla&tut=menu')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Charts', demosAt('charts', '?world=vanilla')],
      ['Next: 2. Sketch a design from the need', demosAt('tables/the-sketch', '?world=vanilla')]
    ]);
  });
});
