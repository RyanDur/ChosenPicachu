import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {
  KeyboardReorderExhibit
} from '@pages/Demos/DragAndDrop/keyboardReorderPart/KeyboardReorderExhibit';
import {sortableList} from '@pages/Demos/DragAndDrop/SortableList/__test_support/sortableList';
import {keyboardReorderExhibit} from '../__test_support/keyboardReorderExhibit';

const keyboardReorderAt = 'drag-and-drop/the-same-moves-from-the-keyboard';

describe('the drag sort tab’s seventh part, the same moves from the keyboard, on its own page', () => {
  test('should say in its head that it is part 7 of 7', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.place()).toHaveTextContent('Drag sort · part 7 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(partsPanel.currentIn(await partsPanel.find())).toHaveAccessibleName('The same moves from the keyboard');
  });

  test('should lead back to sliding the neighbors', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await partFoot.follow('Previous: 6. Sliding the neighbors');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/sliding-the-neighbors'));
  });

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await partFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });

  test('should close the exhibit by saying a grip the pointer can hold and the keys can reach', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.foot()).toHaveTextContent(
      /^The grip that takes the keys\. A grip the pointer can hold and the keys can reach\.$/);
  });
});

describe('the grip that takes the keys', () => {
  test('should keep what a screen reader hears and the grip line out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.announcesLine('What a screen reader hears:')).toBe(false);
    expect(await keyboardReorderExhibit.announcesLine('The grip and the pointer:')).toBe(false);
  });

  test('should tell the reader in the window to tab to a grip, then press an arrow', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.figureCaptioned('The window · tab to a grip, then press ← or →'))
      .toBeVisible();
  });

  test('should say an arrow moves the item one place, and the focus goes with it', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.verdict()).toHaveTextContent(
      /^Tab to a grip and press the left or right arrow: the item moves one place, and focus goes with it\.$/);
  });

  test('should move A one place on when its grip has the focus and the right arrow is pressed', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('A', '{ArrowRight}');

    expect(await keyboardReorderExhibit.seats()).toEqual(['B', 'A', 'C']);
  });

  test('should move C one place back when its grip has the focus and the left arrow is pressed', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('C', '{ArrowLeft}');

    expect(await keyboardReorderExhibit.seats()).toEqual(['A', 'C', 'B']);
  });

  test('should keep the focus on the grip of the item that moved', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('A', '{ArrowRight}');

    expect(await keyboardReorderExhibit.grip('A')).toHaveFocus();
  });

  test('should say nothing yet on the line a screen reader hears before a move', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.heard()).toHaveTextContent(/^nothing yet$/);
  });

  test('should say where the item landed on the line a screen reader hears', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('A', '{ArrowRight}');

    expect(await keyboardReorderExhibit.heard()).toHaveTextContent(/^A moved to 2 of 3$/);
  });

  test('should keep the last item where it is on the right arrow, and say it stays', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('C', '{ArrowRight}');

    expect(await keyboardReorderExhibit.seats()).toEqual(['A', 'B', 'C']);
    expect(await keyboardReorderExhibit.heard()).toHaveTextContent(/^C stays at 3 of 3$/);
  });

  test('should keep the first item where it is on the left arrow, and say it stays', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    await keyboardReorderExhibit.press('A', '{ArrowLeft}');

    expect(await keyboardReorderExhibit.seats()).toEqual(['A', 'B', 'C']);
    expect(await keyboardReorderExhibit.heard()).toHaveTextContent(/^A stays at 1 of 3$/);
  });

  test('should say once, under both its listings, that they were written for the page', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.listingsRead()).toEqual(['a listing', 'a listing', 'Written for this page']);
  });

  test('should link its working code to the grip, the move report and the hook that tells the move, on GitHub', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);

    expect(await keyboardReorderExhibit.workingCode()).toEqual([
      ['SortableItem/Grip.tsx', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/SortableItem/Grip.tsx')],
      ['MoveReport/MoveReport.tsx', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/MoveReport/MoveReport.tsx')],
      ['MoveReport/useMoveReport.ts', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/MoveReport/useMoveReport.ts')]
    ]);
  });

  test('should say an item stays where it is when an arrow is pressed again while it still slides', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);
    await keyboardReorderExhibit.press('A', '{ArrowRight}');

    await keyboardReorderExhibit.press('A', '{ArrowRight}');

    expect(await keyboardReorderExhibit.heard()).toHaveTextContent(/^A stays at 2 of 3$/);
  });

  test('should not take the keys or the pointer before the page’s script runs', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}>
      <PrerenderedPage><KeyboardReorderExhibit/></PrerenderedPage>
    </TestApp>);

    expect(await keyboardReorderExhibit.grip('A')).toBeDisabled();
  });

  test('should ready an item to be dragged when a finger presses its grip', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];
    expect(first).toHaveAttribute('draggable', 'false');

    await sortableList.fingerDown('A');

    expect(first).toHaveAttribute('draggable', 'true');
  });

  test('should leave an item at rest when a finger presses its grip and lifts without a drag', async () => {
    render(<TestApp at={demosAt(keyboardReorderAt)}/>);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];

    const lift = await sortableList.fingerDown('A');
    expect(first).toHaveAttribute('draggable', 'true');

    await lift();

    expect(first).toHaveAttribute('draggable', 'false');
  });
});

describe('a link to the drag sort tab’s retired keyboard story', () => {
  test('should open part 7, which teaches the same moves from the keyboard', async () => {
    const from = demosAt('drag-and-drop');
    render(<TestApp at={`${from}#native-keyboard-story`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(keyboardReorderAt));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open part 7 even when the link also carries the item kept or hidden', async () => {
    const from = demosAt('drag-and-drop', '?demos-origin=keep');
    render(<TestApp at={`${from}#native-keyboard-story`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(keyboardReorderAt));
  });
});
