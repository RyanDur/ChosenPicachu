import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {whereItMayLand} from '@pages/Demos/DragAndDrop/__test_support';

const whereItMayLandAt = 'drag-and-drop/where-it-may-land';

describe('the drag sort tab’s second part, where it may land, on its own page', () => {
  test('should say in its head that it is part 2 of 7', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.place()).toHaveTextContent('Drag sort · part 2 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('Where it may land');
  });

  test('should lead back to a list item that drags, on the tab’s page', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await pageFoot.follow('Previous: 1. A list item that drags');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should lead on to the order changes', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await pageFoot.follow('Next: 3. The order changes');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes'));
  });
});

describe('the list that takes a drop', () => {
  test('should send the reader to the z-index tab, which teaches events', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await whereItMayLand.follow('events');

    expect(appAddress.shown()).toBe(demosAt('z-index'));
  });

  test('should lead from its keyboard line on to part 7, the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await whereItMayLand.follow('Part 7 gives the keyboard the same moves.');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });

  test('should stand in the second part', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.exhibitIn()).toBeInTheDocument();
  });

  test('should open with the items accepting the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.chosen()).toHaveAccessibleName('accept the drop');
  });

  test('should keep refusing the drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await whereItMayLand.theItems('refuse the drop');

    expect(appAddress.search()).toHaveTextContent('?demos-the-items=refuse');
  });

  test('should open refusing the drop from a link that chose it', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt, '?demos-the-items=refuse')}/>);

    expect(await whereItMayLand.chosen()).toHaveAccessibleName('refuse the drop');
  });

  test('should say the picture stays down and a drop event arrives, when the items accept the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.verdict()).toHaveTextContent(/^Drag an item over another and let go: the picture stays down, and a drop event arrives\. The order does not change yet\.$/);
  });

  test('should say the drag is called off and no drop event arrives, when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt, '?demos-the-items=refuse')}/>);

    expect(await whereItMayLand.verdict()).toHaveTextContent(/^Let go, and the drag is called off: the item stays where it was, and no drop event arrives\.$/);
  });

  test('should tell how the browser treats the drop in other words once the items refuse it', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);
    const whenAccepted = (await whereItMayLand.how()).textContent;

    await whereItMayLand.theItems('refuse the drop');

    expect((await whereItMayLand.how()).textContent).not.toBe(whenAccepted);
  });

  test('should keep what the drop handler does out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await whereItMayLand.verdict();

    expect(await whereItMayLand.dropHandler()).not.toHaveRole('status');
  });

  test('should say what the drop handler does when the items accept the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await whereItMayLand.verdict();

    expect(await whereItMayLand.dropHandler()).toBeInTheDocument();
  });

  test('should say nothing of a drop handler when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt, '?demos-the-items=refuse')}/>);

    await whereItMayLand.verdict();

    expect(await whereItMayLand.dropHandler()).not.toBeInTheDocument();
  });

  test('should say no events have been sent before a drag', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark something in its script when the items accept the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in its script when the items refuse the drop', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt, '?demos-the-items=refuse')}/>);

    expect(await whereItMayLand.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the drop target and the list that takes the drop, on GitHub', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.workingCode()).toEqual([
      ['DragAndDrop/items/dropTarget.ts', repository.file('src/pages/Demos/DragAndDrop/items/dropTarget.ts')],
      ['DragAndDrop/HidingList.tsx', repository.file('src/pages/Demos/DragAndDrop/HidingList.tsx')]
    ]);
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.foot()).toHaveTextContent(
      /^The list that takes a drop\. Three draggable items that refuse a drop, then accept one\.$/);
  });
});
