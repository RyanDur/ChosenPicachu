import {Change, FriendBook, friendBook} from '../friendBook';

const shown = [{name: 'marco_egret'}, {name: 'iris_mori'}];

const after = (...changes: readonly Change[]): FriendBook =>
  changes.map(change => friendBook.told(change, 'Ryan_D'))
    .reduce(friendBook.reduce, friendBook.atFirst('Ryan_D'));

const next = (known: FriendBook): string => friendBook.nextToAskAbout(known, shown).orElse('nobody');

describe('whom to ask Lichess about next', () => {
  test('should be the first on show', () => {
    expect(next(after())).toBe('marco_egret');
  });

  test('should be the next once Lichess has answered about the first', () => {
    expect(next(after(friendBook.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})))).toBe('iris_mori');
  });

  test('should pass over one whose answer could not be read', () => {
    expect(next(after(friendBook.heard({friend: 'marco_egret', lastPlayed: {type: 'unreadable'}}))))
      .toBe('iris_mori');
  });

  test('should be nobody once every answer on show is in', () => {
    expect(next(after(
      friendBook.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}}),
      friendBook.heard({friend: 'iris_mori', lastPlayed: {type: 'played', at: 1}})
    ))).toBe('nobody');
  });

  test('should be nobody after Lichess was busy or silent', () => {
    expect(next(after(friendBook.stoppedAsking({why: 'busy'})))).toBe('nobody');
  });

  test('should be the first on show again once the list is asked for again', () => {
    expect(next(after(friendBook.stoppedAsking({why: 'busy'}), friendBook.asked()))).toBe('marco_egret');
  });
});

describe('what is known of the players someone follows', () => {
  test('should be forgotten for the next player', () => {
    const known = friendBook.about(
      after(friendBook.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})), 'Grace'
    );

    expect(next(known)).toBe('marco_egret');
  });
});

describe('an answer to a follow', () => {
  const theirs = after(friendBook.listed({listed: {friends: shown, isWhole: true}}));

  test('should change nothing once someone else is signed in', () => {
    expect(friendBook.reduce(theirs, friendBook.told(friendBook.followed({name: 'sol_reyes'}), 'Grace')))
      .toBe(theirs);
  });

  test('should change nothing once someone else is signed in when it was refused', () => {
    expect(friendBook.reduce(
      theirs, friendBook.told(friendBook.followRefused({name: 'sol_reyes', why: 'listFull'}), 'Grace')
    )).toBe(theirs);
  });
});

describe('what the player types in the search', () => {
  const typedOver = after(
    friendBook.typed({text: 'iris'}), friendBook.searchWritten({search: 'iris'}),
    friendBook.typed({text: 'iris_'})
  );

  test('should be kept when the address brings the search written from it', () => {
    expect(friendBook.reduce(
      typedOver, friendBook.told(friendBook.addressChanged({visit: 'next', written: 'iris'}), 'Ryan_D')
    )
      .searchField.unwritten).toBe('iris_');
  });

  test('should go when the address brings another search', () => {
    expect(friendBook.reduce(
      typedOver, friendBook.told(friendBook.addressChanged({visit: 'back', written: ''}), 'Ryan_D')
    )
      .searchField.unwritten).toBeUndefined();
  });
});
