import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {Paths} from '@navigation';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {aggregations, tablesTab} from '@pages/Demos/Tables/__test_support';
import {partStory} from '@pages/Demos/Tables/stories/__test_support';
import {site} from '@pages/__test_support';

describe('the table tutorials, each on its own page', () => {
  test('should frame the live table on the tutorial Move a column as a column that moves while the numbers keep arriving',
    async () => {
      render(<TestApp at={demosAt('tables/column')}/>);

      expect(await aggregations.framedBy('A column that moves while the numbers keep arriving')).toBeInTheDocument();
    });

  test('should frame the live table on the tutorial Order the rows by a measure as a table that keeps its rows in order',
    async () => {
      render(<TestApp at={demosAt('tables/menu')}/>);

      expect(await aggregations.framedBy('A table that keeps its rows in order')).toBeInTheDocument();
    });

  test('should frame the live table on the tutorial Move a row as a row the trader can put on top', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await aggregations.framedBy('A row the trader can put on top')).toBeInTheDocument();
  });

  test('should frame the live table on the tutorial Widen a column as a column the trader can widen', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await aggregations.framedBy('A column the trader can widen')).toBeInTheDocument();
  });

  test('should tell the reader how to move a column, in the window over the table on Move a column', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    expect(await tablesTab.sayingInFigure('A column that moves while the numbers keep arriving',
      'The table · Drag a header between the first and the last, or focus one and press an arrow key'))
      .toBeInTheDocument();
  });

  test('should tell the reader how to move a row, and that the columns of part 6 still move, on Move a row', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await tablesTab.sayingInFigure('A row the trader can put on top',
      'The table · Drag a row by its grip, or focus a grip and press the up or down arrow. ' +
        'The columns still move, as in part 6')).toBeInTheDocument();
  });

  test('should tell the reader how to order the rows, and that parts 6 and 7 still move, on Order the rows by a measure',
    async () => {
      render(<TestApp at={demosAt('tables/menu')}/>);

      expect(await tablesTab.sayingInFigure('A table that keeps its rows in order',
        'The table · Press the button in a header and choose. ' +
          'The rows and the columns still move, as in parts 6 and 7')).toBeInTheDocument();
    });

  test('should tell the reader how to resize a column, and that parts 6 to 8 still work, on Widen a column', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await tablesTab.sayingInFigure('A column the trader can widen',
      'The table · Drag the handle at the end of a header, or focus the handle and press the left or right ' +
        'arrow. Parts 6 to 8 still work')).toBeInTheDocument();
  });

  test('following a tutorial from the tables tab should open that tutorial’s page', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.followPart('Order the rows by a measure');

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(demosAt('tables/menu'));
    await tablesTab.place();
    expect(tablesTab.scriptShown('Order the rows by a measure')).toBeVisible();
  });

  test('going Back from a tutorial should bring the reader to the list they picked it from', async () => {
    render(<TestApp cameFrom="/" at={demosAt('tables')}/>);
    await tablesTab.followPart('Order the rows by a measure');
    await tablesTab.place();
    expect(tablesTab.scriptsShown()).not.toHaveLength(0);

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('tables')));
    expect(await tablesTab.partLink('Order the rows by a measure')).toBeVisible();
    expect(tablesTab.scriptsShown()).toHaveLength(0);
  });

  test('going Forward again should bring the reader to the tutorial they picked', async () => {
    render(<TestApp cameFrom="/" at={demosAt('tables')}/>);
    await tablesTab.followPart('Order the rows by a measure');
    await tablesTab.place();
    expect(tablesTab.scriptsShown()).not.toHaveLength(0);
    await appAddress.back();
    await waitFor(() => expect(tablesTab.scriptsShown()).toHaveLength(0));

    await appAddress.forward();

    await waitFor(() => expect(tablesTab.scriptShown('Order the rows by a measure')).toBeVisible());
    expect(appAddress.shown()).toBe(demosAt('tables/menu'));
  });

  test('the tutorial Move a column’s page should show its script listing', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    await tablesTab.place();

    expect(tablesTab.scriptShown('Move a column')).toBeVisible();
  });

  test('the tables tab should show none of the tutorials it lists', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.partLink('Move a column');

    expect(tablesTab.scriptsShown()).toHaveLength(0);
  });

  test('a tutorial’s page should show the live table, then only that tutorial', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    await tablesTab.place();

    expect(tablesTab.scriptShown('Widen a column')).toBeVisible();
    expect(aggregations.card()).toBeVisible();
    expect(tablesTab.scriptsShown()).toHaveLength(1);
    expect(tablesTab.titleShown('Slice the design into stories')).not.toBeInTheDocument();
  });

  test('a tutorial’s page should say its place in the book', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    expect(await tablesTab.place()).toHaveTextContent('Tables · part 8 of 9');
  });

  test('the first tutorial’s page should lead back to the part Watch the market live and on to the next tutorial, with the build carried',
    async () => {
      render(<TestApp at={demosAt('tables/column', '?demos-world=vanilla')}/>);

      expect(await partFoot.leadsOn()).toEqual([
        ['Previous: 5. Watch the market live', demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla')],
        ['Next: 7. Move a row', demosAt('tables/row', '?demos-world=vanilla')]
      ]);
    });

  test('a tutorial’s page should lead back to the tutorial before it and on to the one after it', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 7. Move a row', demosAt('tables/row', '?demos-world=vanilla')],
      ['Next: 9. Widen a column', demosAt('tables/resize', '?demos-world=vanilla')]
    ]);
  });

  test('the last tutorial’s page should lead back and nowhere on, since tables is the last tab', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 8. Order the rows by a measure', demosAt('tables/menu', '?demos-world=vanilla')]
    ]);
  });

  test('the last tutorial’s page should say it is the last part', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await partFoot.saying('This is the last part.')).toBeVisible();
  });

  test('the tutorial Order the rows by a measure should link to the part that builds the page’s store, with the build carried',
    async () => {
      const from = demosAt('tables/menu', '?demos-world=vanilla');
      render(<TestApp at={from}/>);

      await tablesTab.follow('Watch the market live');

      expect(await appAddress.movedOnFrom(from))
        .toBe(demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla'));
    });

  test('the tutorial Order the rows by a measure should link to the part that builds the table’s own store, with the build carried',
    async () => {
      const from = demosAt('tables/menu', '?demos-world=vanilla');
      render(<TestApp at={from}/>);

      await tablesTab.follow('Move a column');

      expect(await appAddress.movedOnFrom(from)).toBe(demosAt('tables/column', '?demos-world=vanilla'));
    });

  test('the build chosen on the tables tab should carry into the tutorial it opens', async () => {
    render(<TestApp at={demosAt('tables', '?demos-world=vanilla')}/>);

    await tablesTab.followPart('Widen a column');

    expect(await appAddress.movedOnFrom(demosAt('tables', '?demos-world=vanilla')))
      .toBe(demosAt('tables/resize', '?demos-world=vanilla'));
  });

  test('a tutorial’s page should have its own build dial', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    await tablesTab.pick('Vanilla');

    expect(await appAddress.movedOnFrom(demosAt('tables/menu'))).toBe(demosAt('tables/menu', '?demos-world=vanilla'));
  });

  test('the tutorial Move a column should say it is the third story, built all the way through', async () => {
    render(<TestApp at={demosAt('tables/column')}/>);

    expect(await demosPage.findSays('The third story, built all the way through.')).toBeVisible();
  });

  test('the tutorial Move a row should say it is the fourth story, built all the way through', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await demosPage.findSays('The fourth story, built all the way through.')).toBeVisible();
  });

  test('the tutorial Move a row should say every row can move, the first and the last included', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await partStory.saidOutsideExamples(/Every row can move, the first and the last included/))
      .toHaveLength(1);
  });

  test('the tutorial Move a row should open on its story card, with the trader’s words', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await partStory.card('The trader can move a row')).toEqual([
      'The story this part builds',
      'The trader can move a row',
      'so that the periods they watch closest sit on top.',
      'The trader said: “on top without hunting for it”'
    ]);
  });

  test('the tutorial Move a row should write five examples, each a given, a when and a then, in the board’s words',
    async () => {
      render(<TestApp at={demosAt('tables/row')}/>);

      expect(await partStory.examples()).toEqual([
        [
          'Given the trader presses the grip at the start of a row',
          'When they drag it past the row above or below',
          'Then the two rows change places.'
        ],
        [
          'Given a row at the bottom of the table',
          'When the trader drags it to the top',
          'Then it becomes the first row. Every row can move, the first and the last included.'
        ],
        [
          'Given the trader has moved a row',
          'When trades keep arriving',
          'Then the numbers keep changing and the row stays where the trader put it.'
        ],
        [
          'Given the trader uses a keyboard',
          'When they focus a row’s grip and press the up or down arrow',
          'Then the row moves one place that way, and the grip keeps the focus.'
        ],
        [
          'Given a row has moved',
          'When the move ends',
          'Then a screen reader says where it landed, such as “session moved to 1 of 5”.'
        ]
      ]);
    });

  test('the tutorial Move a row should say what we put in front of the trader, and what their answer decides',
    async () => {
      render(<TestApp at={demosAt('tables/row')}/>);

      expect(await partStory.proposalLines()).toEqual([
        'What we put in front of the trader',
        'The live table, with rows they can move by the grip. We go through the five examples with them, and we '
          + 'watch whether they find the grip without being told. We also ask whether the periods they put on top '
          + 'stay the same through the day. What they say confirms this story or changes it before we build the next.'
      ]);
    });

  test('the tutorial Move a row should end the part on what we put in front of the trader', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await partStory.lastBeforeFoot('Move a row')).toBe('What we put in front of the trader');
  });

  test('the tutorial Order the rows by a measure should write five examples, each a given, a when and a then, in the board’s words',
    async () => {
      render(<TestApp at={demosAt('tables/menu')}/>);

      expect(await partStory.examples()).toEqual([
        [
          'Given the trader opens the menu in the header of a measure',
          'When they choose descending',
          'Then the row with the largest number in that measure is on top, and the header shows which way the rows are '
            + 'ordered.'
        ],
        [
          'Given the rows are ordered by a measure',
          'When trades arrive and the numbers change',
          'Then the rows change places to stay in order.'
        ],
        [
          'Given the trader arranged the rows by hand, then ordered them by a measure',
          'When they choose reset',
          'Then the rows go back to the order the trader arranged.'
        ],
        [
          'Given the rows are ordered by a measure',
          'When the trader moves a row by its grip',
          'Then the ordering by the measure ends, and the other rows stay where they were showing.'
        ],
        [
          'Given the trader uses a screen reader',
          'When they order the rows by volume, largest first',
          'Then it says “volume sorted descending”, and the header says the column is sorted that way.'
        ]
      ]);
    });

  test('the tutorial Order the rows by a measure should say what we put in front of the trader, and what their answer decides',
    async () => {
      render(<TestApp at={demosAt('tables/menu')}/>);

      expect(await partStory.proposalLines()).toEqual([
        'What we put in front of the trader',
        'The live table, with a menu on each measure. We go through the five examples with them. We watch what they do '
          + 'when a row they are reading changes places as the numbers change. We also ask which measures they order the '
          + 'rows by most. What they say confirms this story or changes it before we build the next.'
      ]);
    });

  test('the tutorial Order the rows by a measure should end the part on what we put in front of the trader',
    async () => {
      render(<TestApp at={demosAt('tables/menu')}/>);

      expect(await partStory.lastBeforeFoot('Order the rows by a measure')).toBe('What we put in front of the trader');
    });

  test('the tutorial Order the rows by a measure should open on its story card, with the trader’s words', async () => {
    const storyWords = 'The trader can order the rows by any measure, largest or smallest first, '
      + 'and go back to their own order';
    render(<TestApp at={demosAt('tables/menu')}/>);

    expect(await partStory.card(storyWords)).toEqual([
      'The story this part builds',
      storyWords,
      'so that what matters most right now rises to the top.',
      'The trader said: “changes through the day”'
    ]);
  });

  test('the tutorial Widen a column should write five examples, each a given, a when and a then, in the board’s words',
    async () => {
      render(<TestApp at={demosAt('tables/resize')}/>);

      expect(await partStory.examples()).toEqual([
        [
          'Given the trader doesn’t need a column, and wants its room for one they do',
          'When the trader drags the handle at the end of that column’s header toward its start',
          'Then the column narrows as they drag, and the column beside it takes the room, so a price that '
          + 'was cut off there shows to the cent.'
        ],
        [
          'Given the trader is widening a column',
          'When the column grows',
          'Then the column beside it narrows by the same amount, and the table stays the width it was.'
        ],
        [
          'Given a column is as narrow as it can go, with every button in it still whole',
          'When the trader keeps narrowing it',
          'Then it stays at that width.'
        ],
        [
          'Given the trader uses a keyboard',
          'When they focus a column’s handle and press the right or left arrow',
          'Then the column widens or narrows by two hundredths of the table’s width.'
        ],
        [
          'Given the trader has resized a column',
          'When they let go of the handle',
          'Then a screen reader says the new width, such as “vwap resized to 19%”.'
        ]
      ]);
    });

  test('the tutorial Widen a column should say what we put in front of the trader, and what their answer decides',
    async () => {
      render(<TestApp at={demosAt('tables/resize')}/>);

      expect(await partStory.proposalLines()).toEqual([
        'What we put in front of the trader',
        'The finished table, at the trader’s own desk. We go through the five examples with them, and then the six '
          + 'stories in order. Last we go back to what they told us about the prices, and ask whether they can now read '
          + 'every price to the cent. What they say confirms the feature, or becomes the next story.'
      ]);
    });

  test('the tutorial Widen a column should end the part on what we put in front of the trader', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await partStory.lastBeforeFoot('Widen a column')).toBe('What we put in front of the trader');
  });

  test('the tutorial Widen a column should open on its story card, with the trader’s words', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await partStory.card('The trader can widen a column')).toEqual([
      'The story this part builds',
      'The trader can widen a column',
      'so that they can read every price to the cent.',
      'The trader said: “can’t read them to the cent”'
    ]);
  });

  test('the tutorial Move a row should give a reader moving by headings its story right after its name', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await partStory.firstHeadingsOf('Move a row')).toEqual(['Move a row', 'The trader can move a row']);
  });

  test('the tutorial Move a row should say its story only once', async () => {
    render(<TestApp at={demosAt('tables/row')}/>);

    expect(await partStory.timesSaid('The trader can move a row')).toBe(1);
  });

  test('the tutorial Move a row should point back to Move a column for the drag', async () => {
    const from = demosAt('tables/row', '?demos-world=vanilla');
    render(<TestApp at={from}/>);

    await tablesTab.follow('part 6');

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('tables/column', '?demos-world=vanilla'));
  });

  test('an address naming no tutorial should say there is no room there', async () => {
    render(<TestApp at={demosAt('tables/scroll')}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
  });

  test('should title a tutorial’s page with its tab', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    expect(await demoTabs.title('Demos Tables')).toBeInTheDocument();
  });

  test('should keep Tables as the current tab on a tutorial’s page', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await demoTabs.currentButNotPage()).toEqual(['Tables']);
  });
});

describe('a link saved to an old tables tutorial address', () => {
  test('should open the tutorial it names at that tutorial’s own address', async () => {
    const old = demosAt('tables', '?tut=menu');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu'));
    await tablesTab.place();
    expect(tablesTab.scriptShown('Order the rows by a measure')).toBeVisible();
  });

  test('should return to the page it was followed from on Back', async () => {
    const old = demosAt('tables', '?tut=menu');
    render(<TestApp cameFrom={Paths.record} at={old}/>);
    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu'));

    await appAddress.back();

    expect(await appAddress.movedOnFrom(demosAt('tables/menu'))).toBe(Paths.record);
  });

  test('should open the first tutorial it names, when it names two', async () => {
    const old = demosAt('tables', '?tut=resize&tut=menu');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/resize'));
  });

  test('should open the tutorial in the build the address carries', async () => {
    const old = demosAt('tables', '?tut=resize&world=vanilla');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/resize', '?demos-world=vanilla'));
  });

  test('should carry everything else the address holds, leaving the tutorial it named', async () => {
    const old = demosAt('tables', '?tut=resize&world=vanilla&note=a%26b&col=a&col=b');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old))
      .toBe(demosAt('tables/resize', '?demos-world=vanilla&note=a%26b&col=a&col=b'));
  });

  test('a link saved to the retired sort address should carry the reader’s desk on to Move a column, with the desk’s commas plain',
    async () => {
      const old = demosAt('tables/sort', '?charts=candles,price');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column', '?demos-charts=candles,price'));
    });

  test('a link saved to the retired sort address should carry everything else the address holds', async () => {
    const old = demosAt('tables/sort', '?world=vanilla&gallery-tab=harvard&gallery-page=2');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old))
      .toBe(demosAt('tables/column', '?demos-world=vanilla&gallery-tab=harvard&gallery-page=2'));
  });

  test('a link saved to the retired sort address should land on Move a column in one move, its build under its new name from the start',
    async () => {
      const old = demosAt('tables/sort', '?world=vanilla');
      const page = freshBrowser().tab();
      render(<TestApp at={old} page={page}/>);

      await waitFor(() => expect(appAddress.shown()).toBe(demosAt('tables/column', '?demos-world=vanilla')));

      expect(page.cameThrough()).toEqual([old, demosAt('tables/column', '?demos-world=vanilla')]);
    });

  test('should keep a fragment that names a place on the tutorial’s page', async () => {
    const old = demosAt('tables', '?tut=menu#menu-heading');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu'));
    expect(appAddress.fragment()).toBe('#menu-heading');
  });

  test('should leave behind a station of the old tab, which names no place on the tutorial’s page', async () => {
    const old = demosAt('tables', '?tut=resize#station-3');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/resize'));
    expect(appAddress.fragment()).toBe('');
  });

  test('a link saved to an old tutorial address that names a story should land on the tutorial’s page without the story',
    async () => {
      const old = demosAt('tables', '?tut=sort&sort=column');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
    });

  test('a link saved to the old tutorial address with the row story open should land on the tutorial that tells it',
    async () => {
      const old = demosAt('tables', '?tut=sort&sort=row');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/row'));
    });

  test('a link saved to the old tutorial address with both stories open should land on the first it names',
    async () => {
      const old = demosAt('tables', '?tut=sort&sort=column,row');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
    });

  test('a link saved to the old tutorial address with a story it never told open before the row story should land on the tutorial that tells the row story',
    async () => {
      const old = demosAt('tables', '?tut=sort&sort=foo,row');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/row'));
    });

  test('a link saved to the old tutorial address at a story it never told should land on the tutorial Move a column',
    async () => {
      const old = demosAt('tables', '?tut=sort#resize-widen-story');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
    });

  test('a link saved to the old tutorial address naming no story should land on the tutorial Move a column',
    async () => {
      const old = demosAt('tables', '?tut=sort');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
    });

  test('should open the tutorial it names when it also names a story, and carry neither on', async () => {
    const old = demosAt('tables', '?tut=menu&living=still');
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/menu'));
  });

  test('a link saved to the old tutorial address at the row story should land on the tutorial that tells it, at the story',
    async () => {
      const old = demosAt('tables', '?tut=sort#sort-row-story');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/row'));
      const card = await partStory.cardOf('The trader can move a row');
      await waitFor(() => expect(card).toHaveFocus());
    });

  test('a link saved to the old tutorial address at the column story should land on Move a column, at its top',
    async () => {
      const old = demosAt('tables', '?tut=sort#sort-column-story');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
      expect(appAddress.fragment()).toBe('');
    });

  test('a link saved at the column story with the row story open should land on Move a column, at its top',
    async () => {
      const old = demosAt('tables', '?tut=sort&sort=row#sort-column-story');
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
      expect(appAddress.fragment()).toBe('');
    });

  test('a link saved to Move a column’s own page at the column story should land at its top', async () => {
    const old = `${demosAt('tables/column')}#sort-column-story`;
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
    expect(appAddress.fragment()).toBe('');
  });

  test('a link saved to the retired sort address at the row story should land on Move a row, at the story', async () => {
    const old = `${demosAt('tables/sort')}#sort-row-story`;
    render(<TestApp at={old}/>);

    expect(await appAddress.movedOnFrom(demosAt('tables/sort'))).toBe(demosAt('tables/row'));
    expect(appAddress.fragment()).toBe('#sort-row-story');
    const card = await partStory.cardOf('The trader can move a row');
    await waitFor(() => expect(card).toHaveFocus());
  });

  test('one Tab from the row story, for a reader on a link saved to it, is the examples', async () => {
    render(<TestApp at={`${demosAt('tables/sort')}#sort-row-story`}/>);
    const card = await partStory.cardOf('The trader can move a row');
    await waitFor(() => expect(card).toHaveFocus());

    await partStory.tabOn();

    expect(await partStory.linkInExamples('examples')).toHaveFocus();
  });

  test('a link saved to the retired sort address at the column story should land on Move a column, at its top',
    async () => {
      const old = `${demosAt('tables/sort')}#sort-column-story`;
      render(<TestApp at={old}/>);

      expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables/column'));
      expect(appAddress.fragment()).toBe('');
    });

  test('should stay on the tables tab and its list when it names no tutorial, and leave the name behind', async () => {
    const old = demosAt('tables', '?tut=scroll&world=vanilla');
    render(<TestApp at={old}/>);

    expect(await tablesTab.storyListed('Move a column')).toBeInTheDocument();
    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables', '?demos-world=vanilla'));
  });

  test('a tutorial page reached by an address that still names a tutorial should stay, and leave the name behind',
    async () => {
      const saved = demosAt('tables/resize', '?world=vanilla&tut=menu');
      render(<TestApp at={saved}/>);

      expect(await appAddress.movedOnFrom(saved)).toBe(demosAt('tables/resize', '?demos-world=vanilla'));
    });

  test('should stay on the tables tab when the name it gives is one every object has, not a tutorial', async () => {
    const old = demosAt('tables', '?tut=constructor');
    render(<TestApp at={old}/>);

    expect(await tablesTab.storyListed('Move a column')).toBeInTheDocument();
    expect(await appAddress.movedOnFrom(old)).toBe(demosAt('tables'));
  });
});
