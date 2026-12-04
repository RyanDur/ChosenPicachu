import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {theOrderChanges} from '@pages/Demos/DragAndDrop/__test_support';

const theOrderChangesAt = 'drag-and-drop/the-order-changes';

describe('the drag sort tab’s third part, the order changes, on its own page', () => {
  test('should say in its head that it is part 3 of 3', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    expect(await theOrderChanges.place()).toHaveTextContent('Drag sort · part 3 of 3');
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

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(theOrderChangesAt)}/>);

    await pageFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });
});
