import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {repository} from '@navigation';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {slidingTheNeighbors} from '@pages/Demos/DragAndDrop/__test_support';

const slidingTheNeighborsAt = 'drag-and-drop/sliding-the-neighbors';

describe('the drag sort tab’s sixth part, sliding the neighbors, on its own page', () => {
  test('should say in its head that it is part 6 of 6', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.place()).toHaveTextContent('Drag sort · part 6 of 6');
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('Sliding the neighbors');
  });

  test('should lead back to the item left behind', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    await pageFoot.follow('Previous: 5. The item left behind: keep it or hide it');

    expect(appAddress.shown()).toBe(demosAt('drag-and-drop/the-item-left-behind'));
  });

  test('should lead on to the charts tab', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    await pageFoot.follow('Next tab: Charts');

    expect(appAddress.shown()).toBe(demosAt('charts'));
  });
});

describe('the neighbor that slides', () => {
  test('should stand in the sixth part', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.exhibitIn()).toBeInTheDocument();
  });

  test('should open with the item sliding there', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.chosen()).toHaveAccessibleName('slides there');
  });

  test('should keep the item jumping there in the address, so a copied link opens the same way', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    await slidingTheNeighbors.anItemThatChangesPlace('jumps there');

    expect(appAddress.search()).toHaveTextContent('?demos-changes-place=jumps');
  });

  test('should open with the item jumping there from a link that chose it', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    expect(await slidingTheNeighbors.chosen()).toHaveAccessibleName('jumps there');
  });

  test('should say the neighbor slides into the place we left, when it slides', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.verdict())
      .toHaveTextContent(/^Drag an item across a neighbor: the neighbor slides into the place we left\.$/);
  });

  test('should say the neighbor is in its new place on the next frame, when it jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    expect(await slidingTheNeighbors.verdict())
      .toHaveTextContent(/^Drag an item across a neighbor: the neighbor is in its new place on the next frame\.$/);
  });

  test('should tell how the neighbor moves in other words once it jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);
    const sliding = (await slidingTheNeighbors.how()).textContent;

    await slidingTheNeighbors.anItemThatChangesPlace('jumps there');

    expect((await slidingTheNeighbors.how()).textContent).not.toBe(sliding);
  });

  test('should say the lifted item fades, when the neighbor slides', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.resultLine('The item we lifted:')).toHaveTextContent(/^The item we lifted: it fades where it was, as in the part before, so the picture under the pointer reads as the item itself\.$/);
  });

  test('should say the lifted item fades, when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    expect(await slidingTheNeighbors.resultLine('The item we lifted:')).toHaveTextContent(/^The item we lifted: it fades where it was, as in the part before, so the picture under the pointer reads as the item itself\.$/);
  });

  test('should say what a reader who asks for less motion sees, when the neighbor slides', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.resultLine('For a reader who asks for less motion:')).toHaveTextContent(/^For a reader who asks for less motion: the site’s reset shortens every animation to almost nothing, so the item takes its new place at once\.$/);
  });

  test('should say nothing of less motion, when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    await slidingTheNeighbors.verdict();

    expect(await slidingTheNeighbors.resultLine('For a reader who asks for less motion:')).not.toBeInTheDocument();
  });

  test('should say what the keyboard does when the neighbor slides', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.resultLine('From the keyboard:')).toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\. Part 7 gives the keyboard the same moves\.$/);
  });

  test('should say what the keyboard does when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    expect(await slidingTheNeighbors.resultLine('From the keyboard:')).toHaveTextContent(/^From the keyboard: nothing yet\. Drag and drop has no keyboard events\. Part 7 gives the keyboard the same moves\.$/);
  });

  test('should trade an item with the neighbor it crosses, when the neighbor slides', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    await slidingTheNeighbors.carryPast('A', 'B');

    expect(await slidingTheNeighbors.order()).toEqual(['B', 'A', 'C']);
  });

  test('should trade an item with the neighbor it crosses, when the neighbor jumps', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    await slidingTheNeighbors.carryPast('A', 'B');

    expect(await slidingTheNeighbors.order()).toEqual(['B', 'A', 'C']);
  });

  test('should tell the events the browser sent, none before a drag', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.eventsSent()).toHaveTextContent(/^Events the browser sent none yet$/);
  });

  test('should mark what sliding adds to the script', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.marksInTheScript()).not.toEqual([]);
  });

  test('should mark nothing in the script when the neighbor jumps, since jumping adds nothing', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt, '?demos-changes-place=jumps')}/>);

    expect(await slidingTheNeighbors.marksInTheScript()).toEqual([]);
  });

  test('should link its working code to the slide’s sheet and its starts, on GitHub', async () => {
    render(<TestApp at={demosAt(slidingTheNeighborsAt)}/>);

    expect(await slidingTheNeighbors.workingCode()).toEqual([
      ['DragAndDrop/sortable-list.css', repository.file('src/pages/Demos/DragAndDrop/sortable-list.css')],
      ['DragAndDrop/slide-starts.ts', repository.file('src/pages/Demos/DragAndDrop/slide-starts.ts')]
    ]);
  });
});
