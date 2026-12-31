import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {repository} from '@navigation';
import {appAddress} from '@__test_support/appAddress';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {draggableItemPart} from '@pages/Demos/DragAndDrop/draggableItemPart/__test_support/draggableItemPart';

describe('the drag sort tab’s first part, a list item that drags', () => {
  test('should say in its head that it is part 1 of 7', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.place()).toHaveTextContent('Drag sort · part 1 of 7');
  });

  test('should be listed under what the browser already does', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.listed('What the browser already does'))
      .toEqual(['A list item that drags', 'Where it may land', 'The order changes']);
  });

  test('should list making room, the item left behind and sliding the neighbors under what we build on it', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.listed('What we build on it'))
      .toEqual([
        'Making room: as we hover, or on the drop',
        'The item left behind: keep it or hide it',
        'Sliding the neighbors'
      ]);
  });

  test('should list the same moves from the keyboard under the keyboard', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.listed('The keyboard')).toEqual(['The same moves from the keyboard']);
  });

  test('should open at the top of its page, with the reader’s dials kept, when followed from the parts listed',
    async () => {
      render(<TestApp at={`${demosAt('drag-and-drop', '?demos-parts=hidden')}#a-list-item-that-drags-heading`}/>);

      await draggableItemPart.open('What the browser already does', 'A list item that drags');

      expect(appAddress.shown()).toBe(demosAt('drag-and-drop', '?demos-parts=hidden'));
      expect(appAddress.fragment()).toBe('');
    });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(partsPanel.currentIn(await partsPanel.find())).toHaveAccessibleName('A list item that drags');
  });

  test('should count its seven parts on its tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await demosPage.findSays('Seven parts')).toBeInTheDocument();
  });

  test('should give a list item that drags its name, with no time beside it', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'A list item that drags');

    expect(entry).toHaveTextContent(/^A list item that drags/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should lead back to the z-index tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await partFoot.follow('Previous tab: Z-index');

    expect(appAddress.shown()).toBe(demosAt('z-index'));
  });

  test('should lead on to where it may land', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await partFoot.follow('Next: 2. Where it may land');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/where-it-may-land'));
  });
});

describe('the item that lifts', () => {
  test('should stand in the first part', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.exhibit()).toBeInTheDocument();
  });

  test('should send the reader to part 7 for the keys the list adds', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(demosPage.linksTo(await draggableItemPart.exhibit(),
      demosAt('drag-and-drop/the-same-moves-from-the-keyboard')))
      .toEqual([['part 7', demosAt('drag-and-drop/the-same-moves-from-the-keyboard')]]);
  });

  test('should send the reader to part 3 for the line that gives a drag something to carry', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(demosPage.linksTo(await draggableItemPart.exhibit(), demosAt('drag-and-drop/the-order-changes')))
      .toEqual([['part 3', demosAt('drag-and-drop/the-order-changes')]]);
  });

  test('should open with each item draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.chosen()).toHaveAccessibleName('draggable');
  });

  test('should keep a plain item in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await draggableItemPart.eachIs('a plain item');

    expect(appAddress.search()).toHaveTextContent('?demos-each-item=plain');
  });

  test('should open on a plain item from a link that chose it', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await draggableItemPart.chosen()).toHaveAccessibleName('a plain item');
  });

  test('should say a picture follows the pointer and the item stays where it was, when each item is draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.verdict()).toHaveTextContent(
      /^Press an item and pull: a picture of it follows the pointer\. Let go, and it stays where it was\.$/);
  });

  test('should say nothing lifts and the pointer selects the letters, when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await draggableItemPart.verdict()).toHaveTextContent(
      /^Press an item and pull: nothing lifts\. The pointer selects the letters instead\.$/);
  });

  test('should tell how the browser treats the item in other words once each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);
    const draggableWords = (await draggableItemPart.how()).textContent;

    await draggableItemPart.eachIs('a plain item');

    expect((await draggableItemPart.how()).textContent).not.toBe(draggableWords);
  });

  test('should keep what draggable costs and what stays the browser’s out of what a screen reader announces',
    async () => {
      render(<TestApp at={demosAt('drag-and-drop')}/>);

      await draggableItemPart.verdict();

      expect(await draggableItemPart.announcesLine('What it costs:')).toBe(false);
      expect(await draggableItemPart.announcesLine('What stays the browser’s:')).toBe(false);
    });

  test('should say what draggable costs and what stays the browser’s', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await draggableItemPart.verdict();

    expect(await draggableItemPart.resultLine('What it costs:')).toBeInTheDocument();
    expect(await draggableItemPart.resultLine('What stays the browser’s:')).toBeInTheDocument();
  });

  test('should say nothing of costs or of what stays the browser’s for a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    await draggableItemPart.verdict();

    expect([await draggableItemPart.resultLine('What it costs:'),
      await draggableItemPart.resultLine('What stays the browser’s:')]).toEqual([null, null]);
  });

  test('should say what a draggable item does on an iPhone', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    await draggableItemPart.verdict();

    expect(await draggableItemPart.resultLine('On an iPhone:')).toBeInTheDocument();
  });

  test('should say nothing of an iPhone for a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    await draggableItemPart.verdict();

    expect(await draggableItemPart.resultLine('On an iPhone:')).toBeNull();
  });

  test('should mark something in its HTML when each item is draggable', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.marksInHtml()).not.toEqual([]);
  });

  test('should mark nothing in its HTML when each is a plain item', async () => {
    render(<TestApp at={demosAt('drag-and-drop', '?demos-each-item=plain')}/>);

    expect(await draggableItemPart.marksInHtml()).toEqual([]);
  });

  test('should link its working code to the item the site’s list drags, on GitHub', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.workingCode()).toEqual([
      ['SortableItem/SortableItem.tsx', repository.file('src/pages/Demos/DragAndDrop/SortableList/items/SortableItem/SortableItem.tsx')],
      ['DragAndDrop/dragSort/dragSort.ts', repository.file('src/pages/Demos/DragAndDrop/dragSort/dragSort.ts')]
    ]);
  });

  test('should sum itself up at its foot', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await draggableItemPart.foot()).toHaveTextContent(
      /^The item that lifts\. Three items in a list, with and without the draggable attribute\.$/);
  });
});

describe('a link to a place on the drag sort tab’s first page that retired', () => {
  test('should open a link to the design station, #station-1, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#station-1`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should open a link to the stories station, #station-2, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#station-2`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should open a link to the recipe station, #station-3, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#station-3`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should open a link to the story told by hand, #native-sort-story, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#native-sort-story`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should open a link to the design phase, #phase-design, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#phase-design`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });

  test('should open a link to the stories phase, #phase-stories, at the top of the tab', async () => {
    render(<TestApp at={`${demosAt('drag-and-drop')}#phase-stories`}/>);

    await waitFor(() => expect(appAddress.fragment()).toBe(''));
    expect(appAddress.shown()).toBe(demosAt('drag-and-drop'));
  });
});

describe('a saved link to part 1’s own heading that carries a retired dial', () => {
  test('should stay on part 1 at its heading when it carries the item kept or hidden', async () => {
    const from = demosAt('drag-and-drop', '?demos-origin=keep');
    render(<TestApp at={`${from}#a-list-item-that-drags-heading`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop'));
    expect(appAddress.fragment()).toBe('#a-list-item-that-drags-heading');
  });

  test('should stay on part 1 at its heading when it carries the lazy pace', async () => {
    const from = demosAt('drag-and-drop', '?demos-pace=lazy');
    render(<TestApp at={`${from}#a-list-item-that-drags-heading`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop'));
    expect(appAddress.fragment()).toBe('#a-list-item-that-drags-heading');
  });

  test('should stay on part 1 at its heading when it carries the static motion', async () => {
    const from = demosAt('drag-and-drop', '?demos-motion=static');
    render(<TestApp at={`${from}#a-list-item-that-drags-heading`}/>);

    expect(await appAddress.movedOnFrom(from)).toBe(demosAt('drag-and-drop'));
    expect(appAddress.fragment()).toBe('#a-list-item-that-drags-heading');
  });
});
