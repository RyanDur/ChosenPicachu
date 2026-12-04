import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {whereItMayLand} from '@pages/Demos/DragAndDrop/__test_support';

const whereItMayLandAt = 'drag-and-drop/where-it-may-land';

describe('the drag sort tab’s second part, where it may land, on its own page', () => {
  test('should say in its head that it is part 2 of 2', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    expect(await whereItMayLand.place()).toHaveTextContent('Drag sort · part 2 of 2');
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

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(whereItMayLandAt)}/>);

    await pageFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });
});
