import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {dropReorderExhibit} from '../../dropReorderPart/__test_support/dropReorderExhibit';
import {reorderTimingExhibit} from '../__test_support/reorderTimingExhibit';

const reorderTimingAt = 'drag-and-drop/making-room';

describe('the drag sort tab’s fourth part, making room, on its own page', () => {
  test('should say in its head that it is part 4 of 7', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.place()).toHaveTextContent('Drag sort · part 4 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(partsPanel.currentIn(await partsPanel.find()))
      .toHaveAccessibleName('Making room: as we hover, or on the drop');
  });

  test('should lead back to the order changes', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    await partFoot.follow('Previous: 3. The order changes');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes'));
  });

  test('should lead on to the item left behind', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    await partFoot.follow('Next: 5. The item left behind: keep it or hide it');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-item-left-behind'));
  });
});

describe('a link saved with the drag sort tab’s retired pace dial', () => {
  test('should leave a link that chose the eager pace on part 1, its other dials kept and only the pace dropped', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=eager&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop', '?demos-parts=hidden'));
  });

  test('should leave a link whose pace is neither eager nor lazy on part 1, with only the pace dropped', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=fast&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop', '?demos-parts=hidden'));
  });

  test('should keep the fragment of a link that chose the eager pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=eager');
    render(<TestApp at={`${from}#the-item-that-lifts`}/>);

    await appAddress.movedOnFrom(from);

    expect(appAddress.fragment()).toBe('#the-item-that-lifts');
  });

  test('should open on this part making room on the drop, when it chose the lazy pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop'));
  });

  test('should keep the live dials of a link that chose the lazy pace, dropping only the pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-parts=hidden&demos-makes-room=drop'));
  });

  test('should carry a static motion the link also chose on to part 6’s choice, so the item jumps there', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from))
      .toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop&demos-changes-place=jumps'));
  });

  test('should follow the first pace a link chose, when it chose two', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-pace=eager');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop'));
  });

  test('should keep the parts panel as the reader left it', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-parts=hidden&demos-makes-room=drop'));
  });

  test('should open on the drop the pace chose, even when the link also kept a choice from this part', async () => {
    const from = demosAt('drag-and-drop', '?demos-makes-room=hover&demos-pace=lazy');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop'));
  });

  test('should not be carried to the drag sort tab from another tab, so the reader lands on part 1', async () => {
    render(<TestApp at={demosAt('charts', '?demos-pace=lazy')}/>);

    await demoTabs.open('Drag sort');

    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('drag-and-drop')));
  });
});

describe('the list that makes room', () => {
  test('should stand in the fourth part', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.inItsPart()).toBeInTheDocument();
  });

  test('should open with the list making room as we hover', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.chosen()).toHaveAccessibleName('as we hover');
  });

  test('should keep making room on the drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    await reorderTimingExhibit.theList('on the drop');

    expect(appAddress.search()).toHaveTextContent('?demos-makes-room=drop');
  });

  test('should open making room on the drop from a link that chose it', async () => {
    render(<TestApp at={demosAt(reorderTimingAt, '?demos-makes-room=drop')}/>);

    expect(await reorderTimingExhibit.chosen()).toHaveAccessibleName('on the drop');
  });

  test('should say the two trade places a quarter of the way in, when the list makes room as we hover', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.verdict()).toHaveTextContent(/^Drag an item across a neighbor: the two trade places once the pointer is a quarter of the way in, and the order is settled before we let go\.$/);
  });

  test('should say the list takes the new order on the drop, when it makes room on the drop', async () => {
    render(<TestApp at={demosAt(reorderTimingAt, '?demos-makes-room=drop')}/>);

    expect(await reorderTimingExhibit.verdict()).toHaveTextContent(/^Drag an item across its neighbors: the list holds its shape, and takes the new order on the drop\.$/);
  });

  test('should say a canceled drag puts the list back in the order it started in, when it makes room as we hover', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.how()).toHaveTextContent(/If we cancel the drag, with Escape or by letting go outside the list, the list goes back to the order it started in\.$/);
  });

  test('should tell how the list makes room in other words once it makes room on the drop', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);
    const asWeHover = (await reorderTimingExhibit.how()).textContent;

    await reorderTimingExhibit.theList('on the drop');

    expect((await reorderTimingExhibit.how()).textContent).not.toBe(asWeHover);
  });

  test('should change its verdict in place when the reader switches, so the new words are announced', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);
    const asWeHover = await reorderTimingExhibit.verdict();

    await reorderTimingExhibit.theList('on the drop');

    expect(await reorderTimingExhibit.verdict()).toBe(asWeHover);
    expect(asWeHover).toHaveTextContent(/^Drag an item across its neighbors: the list holds its shape/);
  });

  test('should invite a drag on the payload line before one has happened', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.resultLine('The payload during the drag:'))
      .toHaveTextContent(/^The payload during the drag: drag an item, and this line says what dragover could read\.$/);
  });

  test('should invite a drag on the payload line when the list makes room on the drop', async () => {
    render(<TestApp at={demosAt(reorderTimingAt, '?demos-makes-room=drop')}/>);

    await reorderTimingExhibit.verdict();

    expect(await reorderTimingExhibit.resultLine('The payload during the drag:'))
      .toHaveTextContent(/^The payload during the drag: drag an item, and this line says what dragover could read\.$/);
  });

  test('should lead from its keyboard line on to part 7, the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    await reorderTimingExhibit.follow('Part 7 gives the keyboard the same moves.');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });

  test('should say no events have been sent before a drag', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark something in its script when the list makes room as we hover', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.marksInTheScript()).not.toEqual([]);
  });

  test('should mark something in its script when the list makes room on the drop', async () => {
    render(<TestApp at={demosAt(reorderTimingAt, '?demos-makes-room=drop')}/>);

    expect(await reorderTimingExhibit.marksInTheScript()).not.toEqual([]);
  });

  test('should link its working code to the crossing and to the reducer that trades the items, on GitHub', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.workingCode()).toEqual([
      ['DragAndDrop/dragSort/crossing.ts', repository.file('src/pages/Demos/DragAndDrop/dragSort/crossing.ts')],
      ['DragAndDrop/dragSort/dragSort.ts', repository.file('src/pages/Demos/DragAndDrop/dragSort/dragSort.ts')]
    ]);
  });

  test('should send the reader to part 3’s line on when the payload can be read', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    await reorderTimingExhibit.follow('part 3');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-order-changes', '?demos-the-drop=moves'));
    expect(appAddress.fragment()).toBe('#when-we-can-read-it');
  });

  test('should land a reader who chose the ignored drop on part 3’s line on when the payload can be read', async () => {
    render(<TestApp at={demosAt(reorderTimingAt, '?demos-the-drop=ignored')}/>);

    await reorderTimingExhibit.follow('part 3');

    expect(await dropReorderExhibit.resultLine('When we can read it:')).toBeInTheDocument();
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt(reorderTimingAt)}/>);

    expect(await reorderTimingExhibit.foot()).toHaveTextContent(
      /^The list that makes room\. One list that takes its new order on the drop, or as the pointer crosses each neighbor\.$/);
  });
});

describe('a link to the drag sort tab’s retired step on the item held in state', () => {
  test('should open part 4, which shows what dragover reads', async () => {
    const from = demosAt('drag-and-drop');
    render(<TestApp at={`${from}#step-held-in-state`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open part 4 on the drop when the link also carries the lazy pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy');
    render(<TestApp at={`${from}#step-held-in-state`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop'));
  });

  test('should open part 4 on the drop when the link’s fragment names no place, with the lazy pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy');
    render(<TestApp at={`${from}#statoin-3`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderTimingAt, '?demos-makes-room=drop'));
  });
});
