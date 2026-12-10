import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {theSameMovesFromTheKeyboard} from '@pages/Demos/DragAndDrop/__test_support';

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
});

describe('the grip that takes the keys', () => {
  test('should move A one place on when its grip has the focus and the right arrow is pressed', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    await theSameMovesFromTheKeyboard.press('A', '{ArrowRight}');

    expect(await theSameMovesFromTheKeyboard.seats()).toEqual(['B', 'A', 'C']);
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

  test('should link its working code to the grip and the move report, on GitHub', async () => {
    render(<TestApp at={demosAt(fromTheKeyboardAt)}/>);

    expect(await theSameMovesFromTheKeyboard.workingCode()).toEqual([
      ['DragAndDrop/items/Grip.tsx', repository.file('src/pages/Demos/DragAndDrop/items/Grip.tsx')],
      ['DragAndDrop/items/MoveReport.tsx', repository.file('src/pages/Demos/DragAndDrop/items/MoveReport.tsx')]
    ]);
  });
});
