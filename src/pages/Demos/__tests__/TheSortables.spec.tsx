import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {demoPage, demosAt, demoTabs} from '@pages/Demos/__test_support';
import {render} from '@testing-library/react';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {dragSortTab} from '@pages/Demos/DragAndDrop/__test_support';

describe('the drag sort tab’s introduction', () => {
  test('should open with three paragraphs, then what the user asked for, before part 1’s exhibit', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const asked = await dragSortTab.whatTheUserAskedFor();
    const opening = dragSortTab.paragraphsStarting([
      /^This tab is about what the browser does when we drag\./,
      /^The browser’s drag and drop API also tells the page what the pointer is over,/,
      /^We build that list here on the browser’s own drag\./
    ]);

    expect(outOfReadingOrder([...opening, asked, await dragSortTab.theItemThatLifts()])).toEqual([]);
  });

  test('should attribute what the user asked for to a user', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(dragSortTab.quotedBy(await dragSortTab.whatTheUserAskedFor(), 'a user')).toBeInTheDocument();
  });

  test('should close what the user asked for by naming the ordered list as the element built for it', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(dragSortTab.lastParagraphIn(await dragSortTab.whatTheUserAskedFor())).toBe('Items whose position is the ' +
      'meaning are a list, and an ordered list is the element built for it: entries a reader and a screen reader both ' +
      'walk, in exactly the order the markup says.');
  });

  test('should name the four clues the user said in what the user asked for', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(dragSortTab.cluesIn(await dragSortTab.whatTheUserAskedFor())).toEqual([
      '“the order is mine”',
      '“belongs above something else”',
      '“pick it up and put it there”',
      '“see it stay where I dropped it”'
    ]);
  });

  test('should tell what the user asked for once on the whole tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);
    await dragSortTab.whatTheUserAskedFor();

    expect(dragSortTab.quotes()).toHaveLength(1);
  });

  test('should name each clue once on the whole tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);
    await dragSortTab.whatTheUserAskedFor();

    expect([
      '“the order is mine”',
      '“belongs above something else”',
      '“pick it up and put it there”',
      '“see it stay where I dropped it”'
    ].map(dragSortTab.timesSaid)).toEqual([1, 1, 1, 1]);
  });

  test('should say what it assumes from earlier tabs, linking each tab it names', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await demoTabs.assumedLinks('Drag sort')).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`]
    ]);
  });
});

describe('the links to other tabs', () => {
  test('should link each tab it names to that tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demoPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`]
    ]);
  });

  test('should link its cite of Let’s build this feature to its page', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}z-index/lets-build-this-feature/`)).toEqual([
      ['Let’s build this feature', `${Paths.demos}z-index/lets-build-this-feature/`]
    ]);
  });
});
