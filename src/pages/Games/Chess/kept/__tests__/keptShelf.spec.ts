import {KeptGame} from '..';
import {keptShelf} from '../keptShelf';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const listedOn = (shelf: ReturnType<typeof keptShelf>): readonly string[] =>
  shelf.now().map(({games}) => games.map(({id}) => id)).orElse([]);

describe('the shelf of kept games', () => {
  afterEach(() => window.localStorage.clear());

  test('should no longer list a game once it is removed', () => {
    const shelf = keptShelf(window);
    shelf.keep(afterOneMove);

    shelf.remove('one');

    expect(listedOn(shelf)).toEqual([]);
  });
});
