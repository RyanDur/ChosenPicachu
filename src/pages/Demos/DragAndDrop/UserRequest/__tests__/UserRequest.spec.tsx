import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {userRequest} from '../__test_support/userRequest';

describe('what the user asked for', () => {
  test('should attribute what the user asked for to a user', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await userRequest.quotedBy('a user')).toBeInTheDocument();
  });

  test('should close what the user asked for by naming the ordered list as the element built for it', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await userRequest.lastParagraph()).toBe('Items whose position is the ' +
      'meaning are a list, and an ordered list is the element built for it: entries a reader and a screen reader both ' +
      'walk, in exactly the order the markup says.');
  });

  test('should name the four clues the user said in what the user asked for', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);

    expect(await userRequest.clues()).toEqual([
      '“the order is mine”',
      '“belongs above something else”',
      '“pick it up and put it there”',
      '“see it stay where I dropped it”'
    ]);
  });

  test('should tell what the user asked for once on the whole tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);
    await userRequest.find();

    expect(userRequest.quotes()).toHaveLength(1);
  });

  test('should name each clue once on the whole tab', async () => {
    render(<TestApp at={demosAt('drag-and-drop')}/>);
    await userRequest.find();

    expect([
      '“the order is mine”',
      '“belongs above something else”',
      '“pick it up and put it there”',
      '“see it stay where I dropped it”'
    ].map(userRequest.timesSaid)).toEqual([1, 1, 1, 1]);
  });
});
