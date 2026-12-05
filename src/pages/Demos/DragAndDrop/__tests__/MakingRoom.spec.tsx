import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, demoTabs, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {makingRoom, theOrderChanges} from '@pages/Demos/DragAndDrop/__test_support';

const makingRoomAt = 'drag-and-drop/making-room';

describe('the drag sort tab’s fourth part, making room, on its own page', () => {
  test('should say in its head that it is part 4 of 5', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.place()).toHaveTextContent('Drag sort · part 4 of 5');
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

  test('should lead on to the item left behind', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await pageFoot.follow('Next: 5. The item left behind: keep it or hide it');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-item-left-behind'));
  });
});

describe('a link saved with the drag sort tab’s retired pace dial', () => {
  test('should leave a link that chose the eager pace on part 1, its other dials kept and only the pace dropped', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=eager&demos-origin=hide&demos-motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop', '?demos-origin=hide&demos-motion=static'));
  });

  test('should leave a link whose pace is neither eager nor lazy on part 1, with only the pace dropped', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=fast&demos-origin=hide');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop', '?demos-origin=hide'));
  });

  test('should keep the fragment of a link that chose the eager pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=eager');
    render(<TestApp at={`${from}#native-sort-story`}/>);

    await appAddress.movedOnFrom(from);

    expect(appAddress.fragment()).toBe('#native-sort-story');
  });

  test('should open on this part making room on the drop, when it chose the lazy pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(makingRoomAt, '?demos-makes-room=drop'));
  });

  test('should keep the live dials of a link that chose the lazy pace, dropping only the pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-origin=keep&demos-motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from))
      .toBe(demosAt(makingRoomAt, '?demos-origin=keep&demos-motion=static&demos-makes-room=drop'));
  });

  test('should follow the first pace a link chose, when it chose two', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-pace=eager');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(makingRoomAt, '?demos-makes-room=drop'));
  });

  test('should keep the parts index as the reader left it', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(makingRoomAt, '?demos-parts=hidden&demos-makes-room=drop'));
  });

  test('should open on the drop the pace chose, even when the link also kept a choice from this part', async () => {
    const from = demosAt('drag-and-drop', '?demos-makes-room=hover&demos-pace=lazy');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(makingRoomAt, '?demos-makes-room=drop'));
  });

  test('should not be carried to the drag sort tab from another tab, so the reader lands on part 1', async () => {
    render(<TestApp at={demosAt('charts', '?demos-pace=lazy')}/>);

    await demoTabs.open('Drag sort');

    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('drag-and-drop')));
  });
});

describe('the list that makes room', () => {
  test('should stand in the fourth part', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.exhibitIn()).toBeInTheDocument();
  });

  test('should open with the list making room as we hover', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.chosen()).toHaveAccessibleName('as we hover');
  });

  test('should keep making room on the drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await makingRoom.theList('on the drop');

    expect(appAddress.search()).toHaveTextContent('?demos-makes-room=drop');
  });

  test('should open making room on the drop from a link that chose it', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    expect(await makingRoom.chosen()).toHaveAccessibleName('on the drop');
  });

  test('should say the two trade places a quarter of the way in, when the list makes room as we hover', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.verdict()).toHaveTextContent(/^Drag an item across a neighbor: the two trade places once the pointer is a quarter of the way in, and the order is settled before we let go\.$/);
  });

  test('should say the list takes the new order on the drop, when it makes room on the drop', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    expect(await makingRoom.verdict()).toHaveTextContent(/^Drag an item across its neighbors: the list holds its shape, and takes the new order on the drop\.$/);
  });

  test('should say a canceled drag puts the list back in the order it started in, when it makes room as we hover', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.how()).toHaveTextContent(/If we cancel the drag, with Escape or by letting go outside the list, the list goes back to the order it started in\.$/);
  });

  test('should tell how the list makes room in other words once it makes room on the drop', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);
    const asWeHover = (await makingRoom.how()).textContent;

    await makingRoom.theList('on the drop');

    expect((await makingRoom.how()).textContent).not.toBe(asWeHover);
  });

  test('should change its verdict in place when the reader switches, so the new words are announced', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);
    const asWeHover = await makingRoom.verdict();

    await makingRoom.theList('on the drop');

    expect(await makingRoom.verdict()).toBe(asWeHover);
    expect(asWeHover).toHaveTextContent(/^Drag an item across its neighbors: the list holds its shape/);
  });

  test('should start the list fresh, its order and its events, when the reader switches', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);
    await makingRoom.dropOnto('A', 'C');

    await makingRoom.theList('as we hover');

    expect([await makingRoom.order(), (await makingRoom.eventsSent()).textContent])
      .toEqual([['A', 'B', 'C'], 'Events the browser sent none yet']);
  });

  test('should keep the room it made when the reader lets go in the list beside the items', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);
    await makingRoom.carryPast('A', 'B', 'C');

    await makingRoom.letGoInTheList('A');

    expect(await makingRoom.order()).toEqual(['B', 'C', 'A']);
  });

  test('should move the held item on the drop, as the sample does, even when the payload reads back empty', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    await makingRoom.dropOnto('A', 'C', '');

    expect(await makingRoom.order()).toEqual(['B', 'C', 'A']);
  });

  test('should start the list fresh when the reader switches away and back', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);
    await makingRoom.dropOnto('A', 'C');
    await makingRoom.theList('as we hover');

    await makingRoom.theList('on the drop');

    expect([await makingRoom.order(), (await makingRoom.eventsSent()).textContent])
      .toEqual([['A', 'B', 'C'], 'Events the browser sent none yet']);
  });

  test('should invite a drag on the payload line before one has happened', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.resultLine('The payload during the drag:'))
      .toHaveTextContent(/^The payload during the drag: drag an item, and this line says what dragover could read\.$/);
  });

  test('should invite a drag on the payload line when the list makes room on the drop', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    await makingRoom.verdict();

    expect(await makingRoom.resultLine('The payload during the drag:'))
      .toHaveTextContent(/^The payload during the drag: drag an item, and this line says what dragover could read\.$/);
  });

  test('should say what the keyboard does when the list makes room as we hover', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await makingRoom.verdict();

    expect(await makingRoom.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should say what the keyboard does when the list makes room on the drop', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    await makingRoom.verdict();

    expect(await makingRoom.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should say no events have been sent before a drag', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark something in its script when the list makes room as we hover', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.marksInTheScript()).not.toEqual([]);
  });

  test('should mark something in its script when the list makes room on the drop', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-makes-room=drop')}/>);

    expect(await makingRoom.marksInTheScript()).not.toEqual([]);
  });

  test('should link its working code to the crossing and to the reducer that trades the items, on GitHub', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.workingCode()).toEqual([
      ['DragAndDrop/crossing.ts', repository.file('src/pages/Demos/DragAndDrop/crossing.ts')],
      ['DragAndDrop/drag-sort.ts', repository.file('src/pages/Demos/DragAndDrop/drag-sort.ts')]
    ]);
  });

  test('should send the reader to part 3’s line on when the payload can be read', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    await makingRoom.follow('part 3');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes', '?demos-the-drop=moves'));
    expect(appAddress.fragment()).toBe('#when-we-can-read-it');
  });

  test('should land a reader who chose the ignored drop on part 3’s line on when the payload can be read', async () => {
    render(<TestApp at={demosAt(makingRoomAt, '?demos-the-drop=ignored')}/>);

    await makingRoom.follow('part 3');

    expect(await theOrderChanges.resultLine('When we can read it:')).toBeInTheDocument();
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt(makingRoomAt)}/>);

    expect(await makingRoom.foot()).toHaveTextContent(
      /^The list that makes room\. One list that takes its new order on the drop, or as the pointer crosses each neighbor\.$/);
  });
});
