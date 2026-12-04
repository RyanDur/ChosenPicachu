import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {makingRoom} from '@pages/Demos/DragAndDrop/__test_support';

const makingRoomAt = 'drag-and-drop/making-room';

describe('the drag sort tab’s fourth part, making room, on its own page', () => {
  test('should say in its head that it is part 4 of 4', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.place()).toHaveTextContent('Drag sort · part 4 of 4');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find()))
      .toHaveAccessibleName('Making room: as we hover, or on the drop');
  });

  test('should lead back to the order changes', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await pageFoot.follow('Previous: 3. The order changes');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes'));
  });

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await pageFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });
});
