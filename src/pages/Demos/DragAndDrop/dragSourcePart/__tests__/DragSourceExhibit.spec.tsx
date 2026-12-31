import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {repository} from '@navigation';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {dragSourceExhibit} from '../__test_support/dragSourceExhibit';

const dragSourceAt = 'drag-and-drop/the-item-left-behind';

describe('the drag sort tab’s fifth part, the item left behind, on its own page', () => {
  test('should say in its head that it is part 5 of 7', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.place()).toHaveTextContent('Drag sort · part 5 of 7');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(partsPanel.currentIn(await partsPanel.find()))
      .toHaveAccessibleName('The item left behind: keep it or hide it');
  });

  test('should lead back to making room', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    await partFoot.follow('Previous: 4. Making room: as we hover, or on the drop');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/making-room'));
  });

  test('should lead on to sliding the neighbors', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    await partFoot.follow('Next: 6. Sliding the neighbors');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/sliding-the-neighbors'));
  });
});

describe('the item we lifted', () => {
  test('should stand in the fifth part', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.inItsPart()).toBeInTheDocument();
  });

  test('should open with the lifted item fading', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.chosen()).toHaveAccessibleName('fades');
  });

  test('should keep the item staying in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    await dragSourceExhibit.choose('stays');

    expect(appAddress.search()).toHaveTextContent('?demos-left-behind=stays');
  });

  test('should open with the item staying from a link that chose it', async () => {
    render(<TestApp at={demosAt(dragSourceAt, '?demos-left-behind=stays')}/>);

    expect(await dragSourceExhibit.chosen()).toHaveAccessibleName('stays');
  });

  test('should say the item fades where it was, when it fades', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.verdict()).toHaveTextContent(/^Lift an item: it fades where it was, and the picture under the pointer is the one we follow\.$/);
  });

  test('should say the item stays where it was and a fainter one follows, when it stays', async () => {
    render(<TestApp at={demosAt(dragSourceAt, '?demos-left-behind=stays')}/>);

    expect(await dragSourceExhibit.verdict()).toHaveTextContent(/^Lift an item: it stays where it was, and a second, fainter one follows the pointer\.$/);
  });

  test('should tell how the item looks in other words once it stays', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);
    const fading = (await dragSourceExhibit.how()).textContent;

    await dragSourceExhibit.choose('stays');

    expect((await dragSourceExhibit.how()).textContent).not.toBe(fading);
  });

  test('should keep why the item fades out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.announcesLine('Why it fades and does not go:')).toBe(false);
  });

  test('should say why the item fades and does not go, when it fades', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.resultLine('Why it fades and does not go:')).toHaveTextContent(/^Why it fades and does not go: the item stays in the page and keeps its place, because some browsers end a drag when the item it started from disappears\.$/);
  });

  test('should not say why the item fades, when it stays', async () => {
    render(<TestApp at={demosAt(dragSourceAt, '?demos-left-behind=stays')}/>);

    await dragSourceExhibit.verdict();

    expect(await dragSourceExhibit.resultLine('Why it fades and does not go:')).not.toBeInTheDocument();
  });

  test('should lead from its keyboard line on to part 7, the same moves from the keyboard', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    await dragSourceExhibit.follow('Part 7 gives the keyboard the same moves.');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-same-moves-from-the-keyboard'));
  });

  test('should tell the events the browser sent, none before a drag', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark what fading adds to the script', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.marksInScript()).not.toEqual([]);
  });

  test('should mark nothing in the script when the item stays, since staying adds nothing', async () => {
    render(<TestApp at={demosAt(dragSourceAt, '?demos-left-behind=stays')}/>);

    expect(await dragSourceExhibit.marksInScript()).toEqual([]);
  });

  test('should link its working code to the item that fades and the class it wears, on GitHub, when the item fades', async () => {
    render(<TestApp at={demosAt(dragSourceAt)}/>);

    expect(await dragSourceExhibit.workingCode()).toEqual([
      ['SortableItem/SortableItem.tsx', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/SortableItem/SortableItem.tsx')],
      ['DragAndDrop/dragSort/dragSort.ts', repository.file('src/pages/Demos/DragAndDrop/dragSort/dragSort.ts')],
      ['DragAndDrop/LeftBehindItem.css', repository.file('src/pages/Demos/DragAndDrop/LeftBehindItem.css')]
    ]);
  });

  test('should show no working code when the item stays, since its sample is written for this page', async () => {
    render(<TestApp at={demosAt(dragSourceAt, '?demos-left-behind=stays')}/>);

    expect(await dragSourceExhibit.workingCodeNote()).not.toBeInTheDocument();
  });
});

describe('a link saved with the drag sort tab’s retired origin dial', () => {
  test('should open part 5 with the item staying, when it kept the item', async () => {
    const from = demosAt('drag-and-drop', '?demos-origin=keep');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(dragSourceAt, '?demos-left-behind=stays'));
  });

  test('should open part 5 with the item fading, when it hid the item', async () => {
    const from = demosAt('drag-and-drop', '?demos-origin=hide');
    render(<TestApp at={from}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt(dragSourceAt, '?demos-left-behind=fades'));
  });
});
