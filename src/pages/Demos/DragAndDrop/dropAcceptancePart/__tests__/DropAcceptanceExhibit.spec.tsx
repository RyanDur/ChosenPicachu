import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {dropAcceptanceExhibit} from '../__test_support/dropAcceptanceExhibit';

const dropAcceptanceAt = 'drag-and-drop/where-it-may-land';

const whyTheItemsLiftOnAnIPhone = 'On an iPhone: the items in this window carry their letter, so you can drag them ' +
  'here. The code above doesn’t do that yet, so in your own page Safari would drop the item as soon as it is lifted. ' +
  'In part 3 we write the line that does.';

describe('the drag sort tab’s second part, where it may land, on its own page', () => {
  test('should say in its head that it is part 2 of 7', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.place()).toHaveTextContent('Drag sort · part 2 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(partsPanel.currentIn(await partsPanel.find())).toHaveAccessibleName('Where it may land');
  });

  test('should lead back to a list item that drags, on the tab’s page', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await partFoot.follow('Previous: 1. A list item that drags');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should lead on to the order changes', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await partFoot.follow('Next: 3. The order changes');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes'));
  });
});

describe('the list that takes a drop', () => {
  test('should send the reader to the z-index tab, which teaches events', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.follow('events');

    expect(appAddress.shown()).toBe(demosAt('z-index'));
  });

  test('should lead from its keyboard line on to part 7, the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.follow('Part 7 gives the keyboard the same moves.');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });

  test('should stand in the second part', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.inItsPart()).toBeInTheDocument();
  });

  test('should open with the items accepting the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.chosen()).toHaveAccessibleName('accept the drop');
  });

  test('should keep refusing the drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.theItems('refuse the drop');

    expect(appAddress.search()).toHaveTextContent('?demos-the-items=refuse');
  });

  test('should open refusing the drop from a link that chose it', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt, '?demos-the-items=refuse')}/>);

    expect(await dropAcceptanceExhibit.chosen()).toHaveAccessibleName('refuse the drop');
  });

  test('should say the picture stays down and a drop event arrives, when the items accept the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.verdict()).toHaveTextContent(/^Drag an item over another and let go: the picture stays down, and a drop event arrives\. The order does not change yet\.$/);
  });

  test('should say the drag is called off and no drop event arrives, when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt, '?demos-the-items=refuse')}/>);

    expect(await dropAcceptanceExhibit.verdict()).toHaveTextContent(/^Let go, and the drag is called off: the item stays where it was, and no drop event arrives\.$/);
  });

  test('should tell how the browser treats the drop in other words once the items refuse it', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);
    const whenAccepted = (await dropAcceptanceExhibit.how()).textContent;

    await dropAcceptanceExhibit.theItems('refuse the drop');

    expect((await dropAcceptanceExhibit.how()).textContent).not.toBe(whenAccepted);
  });

  test('should keep what the drop handler does out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.verdict();

    expect(await dropAcceptanceExhibit.dropHandler()).not.toHaveRole('status');
  });

  test('should say what the drop handler does when the items accept the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.verdict();

    expect(await dropAcceptanceExhibit.dropHandler()).toBeInTheDocument();
  });

  test('should say nothing of a drop handler when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt, '?demos-the-items=refuse')}/>);

    await dropAcceptanceExhibit.verdict();

    expect(await dropAcceptanceExhibit.dropHandler()).not.toBeInTheDocument();
  });

  test('should say why the items can be dragged on an iPhone when they accept the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.onAnIPhone()).toHaveTextContent(whyTheItemsLiftOnAnIPhone);
  });

  test('should say why the items can be dragged on an iPhone when they refuse the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt, '?demos-the-items=refuse')}/>);

    expect(await dropAcceptanceExhibit.onAnIPhone()).toHaveTextContent(whyTheItemsLiftOnAnIPhone);
  });

  test('should lead from its iPhone line to part 3, which writes the line that gives a drag something to carry', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    await dropAcceptanceExhibit.follow('part 3');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes'));
  });

  test('should say no events have been sent before a drag', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark something in its script when the items accept the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in its script when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt, '?demos-the-items=refuse')}/>);

    expect(await dropAcceptanceExhibit.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the drop target and the list that takes the drop, on GitHub', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.workingCode()).toEqual([
      ['SortableList/items/dropTarget.ts', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/dropTarget.ts')],
      ['SortableList/SortableList.tsx', repository.file('src/pages/Demos/DragAndDrop/SortableList/SortableList.tsx')]
    ]);
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt(dropAcceptanceAt)}/>);

    expect(await dropAcceptanceExhibit.foot()).toHaveTextContent(
      /^The list that takes a drop\. Three draggable items that refuse a drop, then accept one\.$/);
  });
});
