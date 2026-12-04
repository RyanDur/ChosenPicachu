import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {listItemThatDrags} from '@pages/Demos/DragAndDrop/__test_support';

describe('the drag sort tab’s first part, a list item that drags', () => {
  test('should be the first of the seven drag sort parts', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.place()).toHaveTextContent('Drag sort · part 1 of 7');
  });

  test('should open on what the browser does with one attribute', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.opening()).toHaveTextContent(new RegExp(
      '^One attribute lets the browser lift an item\\. This part shows what the browser does with it before we ' +
      'write any script\\.$'));
  });

  test('should be listed under what the browser already does', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await listItemThatDrags.partsIn('What the browser already does'))
      .toEqual([['A list item that drags', demosAt('drag-and-drop')]]);
  });

  test('should be the current part in the parts list', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(partsIndex.currentIn(await partsIndex.find())).toHaveAccessibleName('A list item that drags');
  });

  test('should lead back to the z-index tab and on to the charts tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous tab: Z-index', demosAt('z-index')],
      ['Next tab: Charts', demosAt('charts')]
    ]);
  });
});
