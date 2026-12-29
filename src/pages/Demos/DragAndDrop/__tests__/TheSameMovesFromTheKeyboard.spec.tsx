import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {
  TheGripThatTakesTheKeys
} from '@pages/Demos/DragAndDrop/parts/the-same-moves-from-the-keyboard/TheGripThatTakesTheKeys';
import {sortableList, theSameMovesFromTheKeyboard} from '@pages/Demos/DragAndDrop/__test_support';

const fromTheKeyboardAt = 'drag-and-drop/the-same-moves-from-the-keyboard';

describe('the drag sort tab’s seventh part, the same moves from the keyboard, on its own page', () => {
  test('should say in its head that it is part 7 of 7', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.place()).toHaveTextContent('Drag sort · part 7 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('The same moves from the keyboard');
  });

  test('should lead back to sliding the neighbors', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await pageFoot.follow('Previous: 6. Sliding the neighbors');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/sliding-the-neighbors'));
  });

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await pageFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });

  test('should close the exhibit by saying a grip the pointer can hold and the keys can reach', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.foot()).toHaveTextContent(
      /^The grip that takes the keys\. A grip the pointer can hold and the keys can reach\.$/);
  });
});

describe('the grip that takes the keys', () => {
  test('should keep what a screen reader hears and the grip line out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.resultLine('What a screen reader hears:')).not.toHaveRole('status');
    expect(await theSameMovesFromTheKeyboard.resultLine('The grip and the pointer:')).not.toHaveRole('status');
  });

  test('should tell the reader in the window to tab to a grip, then press an arrow', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.figureCaptioned('The window · tab to a grip, then press ← or →'))
      .toBeVisible();
  });

  test('should say an arrow moves the item one place, and the focus goes with it', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.verdict()).toHaveTextContent(
      /^Tab to a grip and press the left or right arrow: the item moves one place, and focus goes with it\.$/);
  });

  test('should move A one place on when its grip has the focus and the right arrow is pressed', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.seats()).toEqual(['B', 'A', 'C']);
  });

  test('should move C one place back when its grip has the focus and the left arrow is pressed', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('C', '{ArrowLeft}');

    expect(await theSameMovesFromTheKeyboard.seats()).toEqual(['A', 'C', 'B']);
  });

  test('should keep the focus on the grip of the item that moved', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.grip('A')).toHaveFocus();
  });

  test('should say nothing yet on the line a screen reader hears before a move', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.heard()).toHaveTextContent(/^nothing yet$/);
  });

  test('should say where the item landed on the line a screen reader hears', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.heard()).toHaveTextContent(/^A moved to 2 of 3$/);
  });

  test('should keep the last item where it is on the right arrow, and say it stays', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('C', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.seats()).toEqual(['A', 'B', 'C']);
    expect(await theSameMovesFromTheKeyboard.heard()).toHaveTextContent(/^C stays at 3 of 3$/);
  });

  test('should keep the first item where it is on the left arrow, and say it stays', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('A', '{ArrowLeft}');

    expect(await theSameMovesFromTheKeyboard.seats()).toEqual(['A', 'B', 'C']);
    expect(await theSameMovesFromTheKeyboard.heard()).toHaveTextContent(/^A stays at 1 of 3$/);
  });

  test('should say once, under both its listings, that they were written for the page', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.listingsRead()).toEqual(['a listing', 'a listing', 'Written for this page']);
  });

  test('should link its working code to the grip, the move report and the hook that tells the move, on GitHub', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.workingCode()).toEqual([
      ['DragAndDrop/items/Grip.tsx', repository.file('src/pages/Demos/DragAndDrop/items/Grip.tsx')],
      ['DragAndDrop/items/MoveReport.tsx', repository.file('src/pages/Demos/DragAndDrop/items/MoveReport.tsx')],
      ['DragAndDrop/items/useMoveReport.ts', repository.file('src/pages/Demos/DragAndDrop/items/useMoveReport.ts')]
    ]);
  });

  test('should say an item stays where it is when an arrow is pressed again while it still slides', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);
    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.heard()).toHaveTextContent(/^A stays at 2 of 3$/);
  });

  test('should not take the keys or the pointer before the page’s script runs', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}>
      <PageBuiltAheadOfTime><TheGripThatTakesTheKeys/></PageBuiltAheadOfTime>
    </TestApp>);

    expect(await theSameMovesFromTheKeyboard.grip('A')).toBeDisabled();
  });

  test('should ready an item to be dragged when a finger presses its grip', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];
    expect(first).toHaveAttribute('draggable', 'false');

    await sortableList.fingerDown('A');

    expect(first).toHaveAttribute('draggable', 'true');
  });

  test('should leave an item at rest when a finger presses its grip and lifts without a drag', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);
    const first = sortableList.itemsIn(await sortableList.arrived())[0];

    await sortableList.fingerTap('A');

    expect(first).toHaveAttribute('draggable', 'false');
  });
});

describe('a link to the drag sort tab’s retired keyboard story', () => {
  test('should open part 7, which teaches the same moves from the keyboard', async () => {
    const from = demosAt('drag-and-drop');
    render(<TestApp at={`${from}#native-keyboard-story`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(fromTheKeyboardAt));
    expect(appAddress.fragment()).toBe('');
  });

  test('should open part 7 even when the link also carries the item kept or hidden', async () => {
    const from = demosAt('drag-and-drop', '?demos-origin=keep');
    render(<TestApp at={`${from}#native-keyboard-story`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(fromTheKeyboardAt));
  });
});
