import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {theItemLeftBehind} from '@pages/Demos/DragAndDrop/__test_support';

const theItemLeftBehindAt = 'drag-and-drop/the-item-left-behind';

describe('the drag sort tab’s fifth part, the item left behind, on its own page', () => {
  test('should say in its head that it is part 5 of 6', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.place()).toHaveTextContent('Drag sort · part 5 of 6');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find()))
      .toHaveAccessibleName('The item left behind: keep it or hide it');
  });

  test('should lead back to making room', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    await pageFoot.follow('Previous: 4. Making room: as we hover, or on the drop');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/making-room'));
  });

  test('should lead on to sliding the neighbors', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    await pageFoot.follow('Next: 6. Sliding the neighbors');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/sliding-the-neighbors'));
  });
});

describe('the item we lifted', () => {
  test('should stand in the fifth part', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.exhibitIn()).toBeInTheDocument();
  });

  test('should open with the lifted item fading', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.chosen()).toHaveAccessibleName('fades');
  });

  test('should keep the item staying in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    await theItemLeftBehind.theItem('stays');

    expect(appAddress.search()).toHaveTextContent('?demos-left-behind=stays');
  });

  test('should open with the item staying from a link that chose it', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    expect(await theItemLeftBehind.chosen()).toHaveAccessibleName('stays');
  });

  test('should say the item fades where it was, when it fades', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.verdict()).toHaveTextContent(/^Lift an item: it fades where it was, and the picture under the pointer is the one we follow\.$/);
  });

  test('should say the item stays where it was and a fainter one follows, when it stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    expect(await theItemLeftBehind.verdict()).toHaveTextContent(/^Lift an item: it stays where it was, and a second, fainter one follows the pointer\.$/);
  });

  test('should tell how the item looks in other words once it stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);
    const fading = (await theItemLeftBehind.how()).textContent;

    await theItemLeftBehind.theItem('stays');

    expect((await theItemLeftBehind.how()).textContent).not.toBe(fading);
  });

  test('should say why the item fades and does not go, when it fades', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.resultLine('Why it fades and does not go:')).toHaveTextContent(/^Why it fades and does not go: the item stays in the page and keeps its place, because some browsers end a drag when the item it started from disappears\.$/);
  });

  test('should not say why the item fades, when it stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    await theItemLeftBehind.verdict();

    expect(await theItemLeftBehind.resultLine('Why it fades and does not go:')).not.toBeInTheDocument();
  });

  test('should say what the keyboard does when the item fades', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should say what the keyboard does when the item stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    expect(await theItemLeftBehind.resultLine('From the keyboard:'))
      .toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\.$/);
  });

  test('should keep the order when the lifted item crosses no neighbor', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    await theItemLeftBehind.carryPast('A');

    expect(await theItemLeftBehind.order()).toEqual(['A', 'B', 'C']);
  });

  test('should make room as we hover', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    await theItemLeftBehind.carryPast('A', 'B');

    expect(await theItemLeftBehind.order()).toEqual(['B', 'A', 'C']);
  });

  test('should make room as we hover while the item stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    await theItemLeftBehind.carryPast('A', 'B');

    expect(await theItemLeftBehind.order()).toEqual(['B', 'A', 'C']);
  });

  test('should tell the events the browser sent, none before a drag', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark what fading adds to the script', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in the script when the item stays, since staying adds nothing', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    expect(await theItemLeftBehind.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the item that fades and the class it wears, on GitHub, when the item fades', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt)}/>);

    expect(await theItemLeftBehind.workingCode()).toEqual([
      ['DragAndDrop/items/HideItem.tsx', repository.file('src/pages/Demos/DragAndDrop/items/HideItem.tsx')],
      ['DragAndDrop/fading.css', repository.file('src/pages/Demos/DragAndDrop/fading.css')]
    ]);
  });

  test('should link its working code to the item that stays as it is, on GitHub, when the item stays', async () => {
    render(<TestApp at={demosAt(theItemLeftBehindAt, '?demos-left-behind=stays')}/>);

    expect(await theItemLeftBehind.workingCode()).toEqual([
      ['DragAndDrop/items/KeepItem.tsx', repository.file('src/pages/Demos/DragAndDrop/items/KeepItem.tsx')]
    ]);
  });
});
