import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {theOrderChanges} from '@pages/Demos/DragAndDrop/__test_support';

const theOrderChangesAt = 'drag-and-drop/the-order-changes';

describe('the drag sort tab’s third part, the order changes, on its own page', () => {
  test('should say in its head that it is part 3 of 5', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.place()).toHaveTextContent('Drag sort · part 3 of 5');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('The order changes');
  });

  test('should lead back to where it may land', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await pageFoot.follow('Previous: 2. Where it may land');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/where-it-may-land'));
  });

  test('should lead on to making room', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await pageFoot.follow('Next: 4. Making room: as we hover, or on the drop');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/making-room'));
  });
});

describe('the drop that moves an item', () => {
  test('should stand in the third part', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.exhibitIn()).toBeInTheDocument();
  });

  test('should send the reader to the z-index tab, which teaches events', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await theOrderChanges.follow('event');

    expect(appAddress.shown()).toBe(demosAt('z-index'));
  });

  test('should open with the drop moving the item', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.chosen()).toHaveAccessibleName('moves the item');
  });

  test('should keep an ignored drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await theOrderChanges.theDrop('is ignored');

    expect(appAddress.search()).toHaveTextContent('?demos-the-drop=ignored');
  });

  test('should open with the drop ignored from a link that chose it', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt, '?demos-the-drop=ignored')}/>);

    expect(await theOrderChanges.chosen()).toHaveAccessibleName('is ignored');
  });

  test('should say the dropped item takes that place, when the drop moves the item', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.verdict()).toHaveTextContent(/^Drop an item on another: it takes that place, and the items between shift along\.$/);
  });

  test('should say the list stays as it was, when the drop is ignored', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt, '?demos-the-drop=ignored')}/>);

    expect(await theOrderChanges.verdict()).toHaveTextContent(/^Drop an item on another: the drop arrives, and the list stays as it was\.$/);
  });

  test('should tell how the list treats the drop in other words once the drop is ignored', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);
    const whenMoved = (await theOrderChanges.how()).textContent;

    await theOrderChanges.theDrop('is ignored');

    expect((await theOrderChanges.how()).textContent).not.toBe(whenMoved);
  });

  test('should say when the payload can be read, when the drop moves the item', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await theOrderChanges.verdict();

    expect(await theOrderChanges.resultLine('When we can read it:')).toBeInTheDocument();
  });

  test('should say nothing of when the payload can be read, when the drop is ignored', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt, '?demos-the-drop=ignored')}/>);

    await theOrderChanges.verdict();

    expect(await theOrderChanges.resultLine('When we can read it:')).not.toBeInTheDocument();
  });

  test('should send the reader to the step that keeps the held item in state, on the tab’s page', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await theOrderChanges.follow('step 2');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
    expect(appAddress.fragment()).toBe('#step-held-in-state');
  });

  test('should say what the keyboard does when the drop moves the item', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await theOrderChanges.verdict();

    expect(await theOrderChanges.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should say what the keyboard does when the drop is ignored', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt, '?demos-the-drop=ignored')}/>);

    await theOrderChanges.verdict();

    expect(await theOrderChanges.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should say no events have been sent before a drag', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark something in its script when the drop moves the item', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in its script when the drop is ignored', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt, '?demos-the-drop=ignored')}/>);

    expect(await theOrderChanges.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the kept item and to the reducer that moves it, on GitHub', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.workingCode()).toEqual([
      ['DragAndDrop/items/KeepItem.tsx', repository.file('src/pages/Demos/DragAndDrop/items/KeepItem.tsx')],
      ['DragAndDrop/drag-sort.ts', repository.file('src/pages/Demos/DragAndDrop/drag-sort.ts')]
    ]);
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.foot()).toHaveTextContent(
      /^The drop that moves an item\. A drop that is ignored, then a drop that moves the lifted item\.$/);
  });
});
