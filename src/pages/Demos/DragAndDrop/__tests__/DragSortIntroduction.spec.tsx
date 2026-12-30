import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {render} from '@testing-library/react';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {dragSortTab} from '../__test_support';
import {draggableItemPart} from '@pages/Demos/DragAndDrop/draggableItemPart/__test_support/draggableItemPart';
import {userRequest} from '../UserRequest/__test_support/userRequest';

describe('the drag sort tab’s introduction', () => {
  test('should open with three paragraphs, then what the user asked for, before part 1’s exhibit', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const asked = await userRequest.find();
    const opening = dragSortTab.paragraphsStarting([
      /^This tab is about what the browser does when we drag\./,
      /^The browser’s drag and drop API also tells the page what the pointer is over,/,
      /^We build that list here on the browser’s own drag\./
    ]);

    expect(outOfReadingOrder([...opening, asked, await draggableItemPart.exhibit()])).toEqual([]);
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

    expect(demosPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`]
    ]);
  });

  test('should link its cite of Let’s build this feature to its page', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demosPage.linksToPageIn(tab, `${Paths.demos}z-index/lets-build-this-feature/`)).toEqual([
      ['Let’s build this feature', `${Paths.demos}z-index/lets-build-this-feature/`]
    ]);
  });
});
