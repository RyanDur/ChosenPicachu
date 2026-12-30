import type {Friend, FriendList} from '@components/lichess/otherPlayers';
import {friendPages} from '../friendPages';

const named = (howMany: number): readonly Friend[] =>
  Array.from({length: howMany}, (_, at) => ({name: `friend ${at + 1}`}));

const friends = (howMany: number, isWhole = true): FriendList => ({friends: named(howMany), isWhole});

describe('the pages of the players someone follows', () => {
  test('should open on the first eight', () => {
    const {shown, said} = friendPages.opened(friends(23), 1);

    expect(shown).toEqual(named(8));
    expect(said).toBe('Showing 1 to 8 of 23.');
  });

  test('should end with those left over', () => {
    const {shown, said} = friendPages.opened(friends(23), 3);

    expect(shown.map(({name}) => name))
      .toEqual(['friend 17', 'friend 18', 'friend 19', 'friend 20', 'friend 21', 'friend 22', 'friend 23']);
    expect(said).toBe('Showing 17 to 23 of 23.');
  });

  test('should open the last page when asked for one past the end', () => {
    expect(friendPages.opened(friends(23), 9).page).toBe(3);
  });

  test('should open the first page when asked for one before it', () => {
    expect(friendPages.opened(friends(23), 0).page).toBe(1);
  });

  test('should not count a list Lichess cut short as the whole of it', () => {
    expect(friendPages.opened(friends(23, false), 1).said).toBe('Showing 1 to 8.');
  });

  test('should need no second page for eight', () => {
    expect(friendPages.opened(friends(8), 1).numbers).toEqual([1]);
  });

  test('should number every page when there are fewer than three', () => {
    expect(friendPages.opened(friends(16), 2).numbers).toEqual([1, 2]);
  });

  test('should number the first three from the first page', () => {
    expect(friendPages.opened(friends(400), 1).numbers).toEqual([1, 2, 3]);
  });

  test('should number one either side of a page in the middle', () => {
    expect(friendPages.opened(friends(400), 25).numbers).toEqual([24, 25, 26]);
  });

  test('should number the last three from the last page', () => {
    expect(friendPages.opened(friends(400), 50).numbers).toEqual([48, 49, 50]);
  });
});
