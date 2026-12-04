import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {repository} from '@navigation';
import {appAddress} from '@__test_support/address';
import {demoPage, demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {listItemThatDrags} from '@pages/Demos/DragAndDrop/__test_support';

describe('the drag sort tab’s first part, a list item that drags', () => {
  test('should be the first of the drag sort parts listed, and while it is the only one, part 1 of 1', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.place()).toHaveTextContent('Drag sort · part 1 of 1');
  });

  test('should open on what the browser does with one attribute', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.opening()).toHaveTextContent(new RegExp(
      '^One attribute lets the browser lift an item\\. This part shows what the browser does with it before we ' +
      'write any script\\.$'));
  });

  test('should be listed under what the browser already does', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.partsIn('What the browser already does'))
      .toEqual([['A list item that drags', demosAt('drag-and-drop')]]);
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('A list item that drags');
  });

  test('should say on its tab that its one part takes about a minute', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await demoPage.findSays('One part, about 1 minute.')).toBeInTheDocument();
  });

  test('should lead back to the z-index tab and on to the charts tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Z-index', demosAt('z-index')],
      ['Next tab: Charts', demosAt('charts')]
    ]);
  });
});

describe('the item that lifts', () => {
  test('should stand in the first part', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.exhibitIn()).toBeInTheDocument();
  });

  test('should say a keyboard can’t lift an item, and that the list we build below adds its own keys', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.introduction()).toHaveTextContent(new RegExp('A keyboard can’t lift it\\. The ' +
      'browser’s drag answers only a pointer, so the list we build below adds its own keys\\.$'));
  });

  test('should open with each item draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.chosen()).toHaveAccessibleName('draggable');
  });

  test('should let the browser lift each of its three items when they are draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect((await listItemThatDrags.items()).map(item => [item.textContent, item.getAttribute('draggable')]))
      .toEqual([['A', 'true'], ['B', 'true'], ['C', 'true']]);
  });

  test('should leave its three items to the page when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await listItemThatDrags.eachItemIs('a plain item');

    expect((await listItemThatDrags.items()).map(item => [item.textContent, item.getAttribute('draggable')]))
      .toEqual([['A', null], ['B', null], ['C', null]]);
  });

  test('should keep a plain item in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await listItemThatDrags.eachItemIs('a plain item');

    expect(appAddress.search()).toHaveTextContent('?demos-each-item=plain');
  });

  test('should open on a plain item from a link that chose it', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await listItemThatDrags.chosen()).toHaveAccessibleName('a plain item');
  });

  test('should say a picture follows the pointer and the item stays where it was, when each item is draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.verdict()).toHaveTextContent(
      /^Press an item and pull: a picture of it follows the pointer\. Let go, and it stays where it was\.$/);
  });

  test('should say nothing lifts and the pointer selects the letters, when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await listItemThatDrags.verdict()).toHaveTextContent(
      /^Press an item and pull: nothing lifts\. The pointer selects the letters instead\.$/);
  });

  test('should say how the browser carries the drag image, when each item is draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.how()).toHaveTextContent(new RegExp(
      '^When the drag starts, the browser takes a picture of the item, the drag image, and carries it under the ' +
      'pointer\\. The item itself stays in the list\\. Nothing on the page accepts a drop yet, so on release the ' +
      'browser calls the drag off, and the item is still where it was\\.$'));
  });

  test('should say a list item is not draggable until we say so, when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await listItemThatDrags.how()).toHaveTextContent(new RegExp(
      '^A list item is not draggable until we say so\\. Links and images are draggable from the start, which is ' +
      'why a picture follows the pointer when we pull one\\.$'));
  });

  test('should say what draggable costs', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.resultLine('What it costs:')).toHaveTextContent(new RegExp(
      '^What it costs: every press on an item now starts a lift, so the text in it can no longer be selected\\. ' +
      'We come back to that with a grip\\.$'));
  });

  test('should say what stays the browser’s', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.resultLine('What stays the browser’s:')).toHaveTextContent(
      /^What stays the browser’s: the drag image and the cursor\. No property restyles them\.$/);
  });

  test('should say nothing of costs or of what stays the browser’s for a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    await listItemThatDrags.verdict();

    expect([await listItemThatDrags.resultLine('What it costs:'),
      await listItemThatDrags.resultLine('What stays the browser’s:')]).toEqual([null, null]);
  });

  test('should mark something in its HTML when each item is draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.marksInTheHtml()).not.toEqual([]);
  });

  test('should mark nothing in its HTML when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await listItemThatDrags.marksInTheHtml()).toEqual([]);
  });

  test('should link its working code to the kept item on GitHub', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.workingCode()).toEqual([
      ['DragAndDrop/items/KeepItem.tsx', repository.file('src/pages/Demos/DragAndDrop/items/KeepItem.tsx')]
    ]);
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.foot()).toHaveTextContent(
      /^The item that lifts\. Three items in a list, with and without the draggable attribute\.$/);
  });
});
