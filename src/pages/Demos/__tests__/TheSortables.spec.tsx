import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {itemHeadedBy} from '@__test_support/headed-item';
import {demoPage, demosAt, demoTabs, feedIsSubscribed} from '@pages/Demos/__test_support';
import {render, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {appAddress} from '@__test_support/address';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {explanation, recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {headingsOver} from '@__test_support/headings-over';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {dragSortTab, listControls, sortableList} from '@pages/Demos/DragAndDrop/__test_support';

const nativeRecipe = async (): Promise<HTMLElement> => {
  const feed = await listeningFeed();
  render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);
  await feedIsSubscribed(feed);
  return await dragSortTab.recipe();
};

const withBStillSlidingFromADrop = async (): Promise<void> => {
  const feed = await listeningFeed();
  render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=animated')} feed={feed}/>);
  await feedIsSubscribed(feed);
  await sortableList.arrived();
  sortableList.carryPast('A', 'B');
  sortableList.letGoInTheList('A');
};

describe('the sortable list demo', () => {
  test('should hold the sortable list in an exhibit named for its three items', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(sortableList.heldBy(await dragSortTab.exhibit())).toBeInTheDocument();
  });

  test('a finger pressed on a grip readies its item to be dragged', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];
    expect(first).toHaveAttribute('draggable', 'false');

    await sortableList.fingerDown('A');

    expect(first).toHaveAttribute('draggable', 'true');
  });

  test('a finger pressed and lifted without a drag leaves a kept item at rest', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-origin=keep')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];

    await sortableList.fingerTap('A');

    expect(first).toHaveAttribute('draggable', 'false');
  });

  test('the tab holds its origin and motion dials in a panel named dials, and no pace dial', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);
    await feedIsSubscribed(feed);

    await listControls.panel();

    expect(listControls.dialNames()).toEqual(['origin', 'motion']);
  });

  test('should read the motion dial, animated, in plain words', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=animated')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();

    expect(listControls.reading('motion')).toHaveTextContent('When one item passes another, the crossed item slides to its new place.');
  });

  test('should read the motion dial, static, in plain words', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();

    expect(listControls.reading('motion')).toHaveTextContent('Reorders apply in a single frame; items cut to their new places.');
  });

  test('a step taken while the item still slides says it stays where it is', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=animated')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    await sortableList.moveByKey('A', '{ArrowRight}');

    await sortableList.moveByKey('A', '{ArrowRight}');

    expect(sortableList.moveReport()).toHaveTextContent('A stays at 2 of 3');
  });

  test('a finger pressed and lifted without a drag leaves its item at rest', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];

    await sortableList.fingerTap('A');

    expect(first).toHaveAttribute('draggable', 'false');
  });

  test('pressing the tab the reader is on leaves its open stories open', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await dragSortTab.press(await dragSortTab.recipe(), /The user can arrange the list by hand/);

    await demoTabs.open('Drag sort');

    expect(recipeFolds.story(await dragSortTab.recipe(), 'The user can arrange the list by hand')).toHaveAttribute('open');
  });

  test('the list starts hiding and animated, and says so', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);

    await feedIsSubscribed(feed);
    await sortableList.arrived();
    expect(sortableList.seats()).toEqual(['A', 'B', 'C']);
    expect(listControls.option('Hide')).toBeChecked();
    expect(listControls.option('Animate')).toBeChecked();
    expect(demoPage.says('<HideAnimatedList/>')).toBeVisible();
  });

  test('the dials travel in the url', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('drag-and-drop', '?demos-origin=keep&demos-motion=static')} feed={feed}/>);

    await feedIsSubscribed(feed);
    await sortableList.arrived();
    expect(listControls.option('Keep')).toBeChecked();
    expect(listControls.option('Static')).toBeChecked();
    expect(demoPage.says('<KeepStaticList/>')).toBeVisible();
  });

  test('a drag the reader cancels puts the list back in the order it started in', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    sortableList.carryPast('A', 'B');

    sortableList.cancel('A');

    await waitFor(() => expect(sortableList.seats()).toEqual(['A', 'B', 'C']));
  });

  test('a drag the reader cancels says the item went back to where it started', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    sortableList.carryPast('A', 'B');

    sortableList.cancel('A');

    await waitFor(() => expect(sortableList.moveReport()).toHaveTextContent('A went back to 1 of 3'));
  });

  test('a drag carried back to where it started and canceled does not say the item went back', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    sortableList.carryPast('A', 'B');
    sortableList.carryBackPast('B');

    sortableList.cancel('A');

    await waitFor(() => expect(sortableList.moveReport()).toHaveTextContent('A moved to 1 of 3'));
  });

  test('a drag canceled while its neighbor slides leaves the next drag free to cross', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=animated')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    sortableList.carryPast('A', 'B');
    sortableList.cancel('A');

    sortableList.carryPast('A', 'B');

    await waitFor(() => expect(sortableList.seats()).toEqual(['B', 'A', 'C']));
  });

  test('a drag canceled where it started leaves a neighbor still sliding from the last drop', async () => {
    await withBStillSlidingFromADrop();
    sortableList.lift('C');
    sortableList.cancel('C');

    await sortableList.moveByKey('B', '{ArrowRight}');

    expect(sortableList.moveReport()).toHaveTextContent('B stays at 1 of 3');
  });

  test('a drag that goes back leaves a neighbor still sliding from the last drop', async () => {
    await withBStillSlidingFromADrop();
    sortableList.lift('C');
    sortableList.carryBackPast('A');
    sortableList.cancel('C');

    await sortableList.moveByKey('B', '{ArrowRight}');

    expect(sortableList.moveReport()).toHaveTextContent('B stays at 1 of 3');
  });

  test('a drag let go in the list keeps the order the hover made', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await sortableList.arrived();
    sortableList.carryPast('A', 'B');

    sortableList.letGoInTheList('A');

    await waitFor(() => expect(sortableList.seats()).toEqual(['B', 'A', 'C']));
  });

  test('an arrow key walks an item past its neighbor, and back', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('drag-and-drop', '?demos-motion=static')} feed={feed}/>);

    await feedIsSubscribed(feed);
    await sortableList.arrived();
    await sortableList.moveByKey('A', '{ArrowRight}');

    expect(sortableList.seats()).toEqual(['B', 'A', 'C']);

    await sortableList.moveByKey('A', '{ArrowLeft}');
    expect(sortableList.seats()).toEqual(['A', 'B', 'C']);
  });

  test('an arrow walk says the move', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('drag-and-drop')} feed={feed}/>);

    await feedIsSubscribed(feed);
    await sortableList.arrived();
    await sortableList.moveByKey('A', '{ArrowRight}');

    expect(sortableList.moveReport()).toHaveTextContent('A moved to 2 of 3');
  });

  test('should open the recipe with both stories listed', async () => {
    const recipe = await nativeRecipe();

    expect(recipe).toBeVisible();
    expect(demoPage.title('let’s build this feature')).toBeVisible();
    expect(recipeFolds.story(recipe, 'The user can arrange the list by hand')).toBeInTheDocument();
    expect(recipeFolds.story(recipe, 'The user can arrange the list from the keyboard')).toBeInTheDocument();
  });

  test('should hold what a design cannot tell us as a section of its own, its questions under its title', async () => {
    await nativeRecipe();

    const [firstQuestion] = explanation.runsIn(await explanation.part('what a design cannot tell us'));

    expect(headingsOver.nearest(firstQuestion)).toBe('what a design cannot tell us');
  });

  test('should head the stations from design to layers, linking the user story and dataTransfer', async () => {
    const recipe = await nativeRecipe();

    expect(demoPage.title('Sketch a design from the need')).toBeVisible();
    expect(await explanation.part('what a design cannot tell us')).toBeVisible();
    expect(demoPage.title('The user can keep the list in the order they mean')).toBeVisible();
    expect(demoPage.signpost('user story'))
      .toHaveAttribute('href', expect.stringContaining('initialcapacity.io/insights/user-story'));
    expect(demoPage.title('Add features, in the order they were asked for')).toBeVisible();
    expect(explanation.linkNamed(recipe, 'dataTransfer'))
      .toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/API/DataTransfer'));
  });

  test('the slices point at their station', async () => {
    await nativeRecipe();

    expect(demoPage.title('Slice the design into stories')).toBeVisible();
    expect(demoPage.smallerStoryLinks())
      .toEqual(['#station-3', '#station-3']);
    expect(demoPage.smallerStoryLinksLandingNowhere()).toEqual([]);
  });

  test('opening the by-hand story points at the tables demo', async () => {
    const recipe = await nativeRecipe();

    await dragSortTab.press(recipe, /The user can arrange the list by hand/);

    expect(recipeFolds.story(recipe, 'The user can arrange the list by hand')).toHaveAttribute('open');
    const steps = recipeFolds.steps(recipeFolds.story(recipe, 'The user can arrange the list by hand'));
    expect(explanation.linkNamed(steps[steps.length - 1], /Tables demo/))
      .toHaveAttribute('href', '/demos/tables/column/');
  });

  const byHandStoryDialedKeepStatic = async (): Promise<HTMLElement> => {
    const recipe = await nativeRecipe();
    await dragSortTab.press(recipe, /The user can arrange the list by hand/);
    await dragSortTab.chooseIn(recipe, 'Keep');
    await dragSortTab.chooseIn(recipe, 'Static');
    return recipe;
  };

  test('the recipe teaches whatever the dials are set to', async () => {
    const recipe = await byHandStoryDialedKeepStatic();

    expect(recipeFolds.stepTitled(recipe, 'Leave the lifted card where it was')).toBeInTheDocument();
    expect(recipeFolds.stepTitled(recipe, 'Start the static list with motion off')).toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Fade the lifted card almost away')).not.toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Slide the crossed item into place')).not.toBeInTheDocument();
  });

  test('a dial turned in the recipe keeps the by-hand story open', async () => {
    const recipe = await byHandStoryDialedKeepStatic();

    expect(recipeFolds.story(recipe, 'The user can arrange the list by hand')).toHaveAttribute('open');
  });

  test("turning a dial in the recipe turns the list's own controls", async () => {
    await byHandStoryDialedKeepStatic();

    expect(listControls.option('Keep')).toBeChecked();
    expect(listControls.option('Static')).toBeChecked();
  });
});

describe('arriving at a station', () => {
  test('should take the keyboard to the station the address names', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={`${demosAt('drag-and-drop')}#station-3`} feed={feed}/>);
    await feedIsSubscribed(feed);

    await demoPage.findTitle('Add features, in the order they were asked for');

    await waitFor(() => expect(itemHeadedBy('the stations', 'Add features, in the order they were asked for')).toHaveFocus());
  });
});

describe('the native drag sort tutorial’s steps', () => {
  test('should send the reader to where it may land for the call that accepts a drop', async () => {
    const story = await recipeFolds.press(await nativeRecipe(), 'The user can arrange the list by hand');

    await userEvent.click(explanation.linkNamed(recipeFolds.steps(story)[2], 'Part 2, Where it may land'));

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/where-it-may-land'));
  });

  test('should head the by-hand story’s steps in order', async () => {
    const story = await recipeFolds.press(await nativeRecipe(), 'The user can arrange the list by hand');

    expect(recipeFolds.stepTitles(story)).toEqual([
      'Arm the drag from its grip',
      'Keep which item is held in state, not in the drag’s payload',
      'Accept a drop only from the list’s own items',
      'A swap counts once the pointer is a quarter of the way into a neighbor',
      'Reorder at the crossing',
      'Fade the lifted card almost away',
      'Slide the crossed item into place',
      'What drag and drop cannot give you'
    ]);
  });
});

describe('the drag sort tab’s introduction', () => {
  test('should open with the board’s three paragraphs, then what the user asked for, then what comes before the build, before the exhibit', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const asked = await dragSortTab.whatTheUserAskedFor();
    const opening = dragSortTab.paragraphsStarting([
      /^This tab is about what the browser does when we drag\./,
      /^The browser’s drag and drop API also tells the page what the pointer is over,/,
      /^We build that list here on the browser’s own drag\./
    ]);

    expect(outOfReadingOrder([...opening, asked, await dragSortTab.beforeWeBuild(), await dragSortTab.exhibit()]))
      .toEqual([]);
  });

  test('should head Three items to put in order at the tab’s own rank', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await dragSortTab.threeItemsHeading()).toBeInTheDocument();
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
    await nativeRecipe();

    expect(dragSortTab.quotes()).toHaveLength(1);
  });

  test('should name each clue once on the whole tab', async () => {
    await nativeRecipe();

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
  test('should link the custom property in the slide step to the accordions tab', async () => {
    const story = await recipeFolds.press(await nativeRecipe(), 'The user can arrange the list by hand');

    const slideStep = recipeFolds.stepHeaded(story, 'Slide the crossed item into place');

    expect(explanation.linkNamed(slideStep, 'custom property')).toHaveAttribute('href', `${Paths.demos}accordions/`);
  });

  test('should link each tab it names, and each term a tab teaches, to that tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demoPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['accordions tab', `${Paths.demos}accordions/`],
      ['dials', `${Paths.demos}accordions/`],
      ['custom property', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each term and each cite of Let’s build this feature to its page', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}z-index/lets-build-this-feature/`)).toEqual([
      ['Let’s build this feature', `${Paths.demos}z-index/lets-build-this-feature/`],
      ['Let’s build this feature', `${Paths.demos}z-index/lets-build-this-feature/`],
      ['reducer', `${Paths.demos}z-index/lets-build-this-feature/`],
      ['context', `${Paths.demos}z-index/lets-build-this-feature/`],
      ['dispatch', `${Paths.demos}z-index/lets-build-this-feature/`]
    ]);
  });

  test('should link each term and each cite of Why the popover wins to its page', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const tab = await demoTabs.arrivedOn('Drag sort');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['State', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });
});
