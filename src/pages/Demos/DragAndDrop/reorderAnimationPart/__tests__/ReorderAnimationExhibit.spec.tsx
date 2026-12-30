import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {reorderAnimationExhibit} from '../__test_support/reorderAnimationExhibit';

const reorderAnimationAt = 'drag-and-drop/sliding-the-neighbors';

describe('the drag sort tab’s sixth part, sliding the neighbors, on its own page', () => {
  test('should say in its head that it is part 6 of 7', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.place()).toHaveTextContent('Drag sort · part 6 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(partsPanel.currentIn(await partsPanel.find())).toHaveAccessibleName('Sliding the neighbors');
  });

  test('should lead back to the item left behind', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    await partFoot.follow('Previous: 5. The item left behind: keep it or hide it');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-item-left-behind'));
  });

  test('should lead on to the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    await partFoot.follow('Next: 7. The same moves from the keyboard');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });
});

describe('a link that chose the tab’s motion dial, which has moved to this part', () => {
  test('should leave a link that chose an animated list on part 1, which still animates, its other dials kept and only the motion dropped', async () => {
    const from = demosAt('drag-and-drop', '?demos-motion=animated&demos-parts=hidden');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop', '?demos-parts=hidden'));
  });

  test('should open on this part with the item jumping there, when it chose a static list', async () => {
    const from = demosAt('drag-and-drop', '?demos-motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(reorderAnimationAt, '?demos-changes-place=jumps'));
  });

  test('should keep the live dials of a link that chose the motion, dropping only the motion', async () => {
    const from = demosAt('drag-and-drop', '?demos-parts=hidden&demos-motion=static');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from))
      .toBe(demosAt(reorderAnimationAt, '?demos-parts=hidden&demos-changes-place=jumps'));
  });
});

describe('the neighbor that slides', () => {
  test('should stand in the sixth part', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.inItsPart()).toBeInTheDocument();
  });

  test('should open with the item sliding there', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.chosenIn('An item that changes place')).toHaveAccessibleName('slides there');
  });

  test('should keep the item jumping there in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    await reorderAnimationExhibit.choose('jumps there');

    expect(appAddress.search()).toHaveTextContent('?demos-changes-place=jumps');
  });

  test('should keep the item jumping there in the address of the next part, for a reader who goes on by the foot', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);
    await reorderAnimationExhibit.choose('jumps there');

    await partFoot.follow('Next: 7. The same moves from the keyboard');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard', '?demos-changes-place=jumps'));
  });

  test('should open with the item jumping there from a link that chose it', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.chosenIn('An item that changes place')).toHaveAccessibleName('jumps there');
  });

  test('should open with the list making room as we hover', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.chosenIn('The list makes room')).toHaveAccessibleName('as we hover');
  });

  test('should keep the list making room on the drop in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    await reorderAnimationExhibit.choose('on the drop');

    expect(appAddress.search()).toHaveTextContent('?demos-makes-room=drop');
  });

  test('should open with the list making room on the drop when the reader chose it in an earlier part', async () => {
    render(<TestApp at={demosAt('drag-and-drop/the-item-left-behind', '?demos-makes-room=drop')}/>);

    await partFoot.follow('Next: 6. Sliding the neighbors');

    expect(await reorderAnimationExhibit.chosenIn('The list makes room')).toHaveAccessibleName('on the drop');
  });

  test('should say every item whose place changed slides there together, when the list slides on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop')}/>);

    expect(await reorderAnimationExhibit.verdict())
      .toHaveTextContent(/^Drop an item on another: every item whose place changed slides there together\.$/);
  });

  test('should say the new order is there on the next frame, when the list jumps on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop&demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.verdict())
      .toHaveTextContent(/^Drop an item on another: the new order is there on the next frame\.$/);
  });

  test('should tell how the items move in other words once the list slides on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);
    const asWeHover = (await reorderAnimationExhibit.how()).textContent;

    await reorderAnimationExhibit.choose('on the drop');

    expect((await reorderAnimationExhibit.how()).textContent).not.toBe(asWeHover);
  });

  test('should keep the lifted item and less motion lines out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop')}/>);

    expect(await reorderAnimationExhibit.resultLine('The item we lifted:')).not.toHaveRole('status');
    expect(await reorderAnimationExhibit.resultLine('For a reader who asks for less motion:')).not.toHaveRole('status');
  });

  test('should say what a reader who asks for less motion sees, when the list slides on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop')}/>);

    expect(await reorderAnimationExhibit.resultLine('For a reader who asks for less motion:')).toBeInTheDocument();
  });

  test('should say nothing of less motion, when the list jumps on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop&demos-changes-place=jumps')}/>);

    await reorderAnimationExhibit.verdict();

    expect(await reorderAnimationExhibit.resultLine('For a reader who asks for less motion:')).not.toBeInTheDocument();
  });

  test('should mark what sliding on the drop adds to the script', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop')}/>);

    expect(await reorderAnimationExhibit.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in the script when the list jumps on the drop', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-makes-room=drop&demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.marksInTheScript()).toEqual([]);
  });

  test('should say the neighbor slides into the place we left, when it slides', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.verdict())
      .toHaveTextContent(/^Drag an item across a neighbor: the neighbor slides into the place we left\.$/);
  });

  test('should say the neighbor is in its new place on the next frame, when it jumps', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.verdict())
      .toHaveTextContent(/^Drag an item across a neighbor: the neighbor is in its new place on the next frame\.$/);
  });

  test('should tell how the neighbor moves in other words once it jumps', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);
    const sliding = (await reorderAnimationExhibit.how()).textContent;

    await reorderAnimationExhibit.choose('jumps there');

    expect((await reorderAnimationExhibit.how()).textContent).not.toBe(sliding);
  });

  test('should say the lifted item fades, when the neighbor slides', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.resultLine('The item we lifted:')).toHaveTextContent(/^The item we lifted: it fades where it was, as in the part before, so the picture under the pointer reads as the item itself\.$/);
  });

  test('should say the lifted item fades, when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.resultLine('The item we lifted:')).toHaveTextContent(/^The item we lifted: it fades where it was, as in the part before, so the picture under the pointer reads as the item itself\.$/);
  });

  test('should say what a reader who asks for less motion sees, when the neighbor slides', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.resultLine('For a reader who asks for less motion:')).toHaveTextContent(/^For a reader who asks for less motion: the site’s reset shortens every animation to almost nothing, so the item takes its new place at once\.$/);
  });

  test('should say nothing of less motion, when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-changes-place=jumps')}/>);

    await reorderAnimationExhibit.verdict();

    expect(await reorderAnimationExhibit.resultLine('For a reader who asks for less motion:')).not.toBeInTheDocument();
  });

  test('should lead from its keyboard line on to part 7, the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    await reorderAnimationExhibit.follow('Part 7 gives the keyboard the same moves.');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });

  test('should tell the events the browser sent, none before a drag', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark what sliding adds to the script', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in the script when the neighbor jumps, since jumping adds nothing', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt, '?demos-changes-place=jumps')}/>);

    expect(await reorderAnimationExhibit.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the slide’s sheet and its starts, on GitHub', async () => {
    render(<TestApp at={demosAt(reorderAnimationAt)}/>);

    expect(await reorderAnimationExhibit.workingCode()).toEqual([
      ['DragAndDrop/itemSlide/ItemSlide.css', repository.file('src/pages/Demos/DragAndDrop/itemSlide/ItemSlide.css')],
      ['DragAndDrop/itemSlide/slideStarts.ts', repository.file('src/pages/Demos/DragAndDrop/itemSlide/slideStarts.ts')]
    ]);
  });
});
