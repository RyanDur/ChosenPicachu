import {FriendBook, friendBook} from '../friendBook';
import {FriendsChange, friendsChange} from '../friendsChange';
import {lastGames} from '../lastGames';

const shown = [{name: 'marco_egret'}, {name: 'iris_mori'}];

const after = (...changes: readonly FriendsChange[]): FriendBook =>
  changes.map(change => friendBook.told(change, 'Ryan_D'))
    .reduce(friendBook.reduce, friendBook.atFirst('Ryan_D'));

const next = (known: FriendBook): string => lastGames.nextToAskAbout(known.lastGames, shown).orElse('nobody');

describe('whom to ask Lichess about next', () => {
  test('should be the first on show', () => {
    expect(next(after())).toBe('marco_egret');
  });

  test('should be the next once Lichess has answered about the first', () => {
    expect(next(after(friendsChange.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})))).toBe('iris_mori');
  });

  test('should pass over one whose answer could not be read', () => {
    expect(next(after(friendsChange.heard({friend: 'marco_egret', lastPlayed: {type: 'unreadable'}}))))
      .toBe('iris_mori');
  });

  test('should be nobody once every answer on show is in', () => {
    expect(next(after(
      friendsChange.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}}),
      friendsChange.heard({friend: 'iris_mori', lastPlayed: {type: 'played', at: 1}})
    ))).toBe('nobody');
  });

  test('should be nobody after Lichess was busy or silent', () => {
    expect(next(after(friendsChange.stoppedAsking({why: 'busy'})))).toBe('nobody');
  });

  test('should be the first on show again once the list is asked for again', () => {
    expect(next(after(friendsChange.stoppedAsking({why: 'busy'}), friendsChange.asked()))).toBe('marco_egret');
  });
});

describe('what is known of the players someone follows', () => {
  test('should be forgotten for the next player', () => {
    const known = friendBook.about(
      after(friendsChange.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})), 'Grace'
    );

    expect(next(known)).toBe('marco_egret');
  });
});

describe('an answer to a follow', () => {
  const theirs = after(friendsChange.listed({listed: {friends: shown, isWhole: true}}));

  test('should change nothing once someone else is signed in', () => {
    expect(friendBook.reduce(theirs, friendBook.told(friendsChange.followed({name: 'sol_reyes'}), 'Grace')))
      .toBe(theirs);
  });

  test('should change nothing once someone else is signed in when it was refused', () => {
    expect(friendBook.reduce(
      theirs, friendBook.told(friendsChange.followRefused({name: 'sol_reyes', why: 'listFull'}), 'Grace')
    )).toBe(theirs);
  });

  test('should not have the ratings asked for again when the player had left the tab before it came', () => {
    const known = after(
      friendsChange.followAsked({name: 'sol_reyes'}), friendsChange.tabClosed(),
      friendsChange.notRated({why: 'silent'}), friendsChange.followed({name: 'sol_reyes'})
    );

    expect(friendBook.yetToRate(known, ['otto_fern'])).toEqual([]);
  });
});

describe('what the player types in the search', () => {
  const typedOver = after(
    friendsChange.typed({text: 'iris'}), friendsChange.searchWritten({search: 'iris'}),
    friendsChange.typed({text: 'iris_'})
  );

  test('should be kept when the address brings the search written from it', () => {
    expect(friendBook.reduce(
      typedOver, friendBook.told(friendsChange.addressChanged({visit: 'next', written: 'iris'}), 'Ryan_D')
    )
      .searchField.unwritten).toBe('iris_');
  });

  test('should go when the address brings another search', () => {
    expect(friendBook.reduce(
      typedOver, friendBook.told(friendsChange.addressChanged({visit: 'back', written: ''}), 'Ryan_D')
    )
      .searchField.unwritten).toBeUndefined();
  });
});
