import {Change, FriendsKnown, friendsKnown} from '../friendsKnown';

const shown = [{name: 'marco_egret'}, {name: 'iris_mori'}];

const after = (...changes: readonly Change[]): FriendsKnown =>
  changes.map(change => friendsKnown.told('Ryan_D', change))
    .reduce(friendsKnown.reduce, friendsKnown.atFirst('Ryan_D'));

const next = (known: FriendsKnown): string => friendsKnown.nextToAskAbout(known, shown).orElse('nobody');

describe('whom to ask Lichess about next', () => {
  test('should be the first on show', () => {
    expect(next(after())).toBe('marco_egret');
  });

  test('should be the next once Lichess has answered about the first', () => {
    expect(next(after(friendsKnown.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})))).toBe('iris_mori');
  });

  test('should pass over one whose answer could not be read', () => {
    expect(next(after(friendsKnown.heard({friend: 'marco_egret', lastPlayed: {type: 'unreadable'}}))))
      .toBe('iris_mori');
  });

  test('should be nobody once every answer on show is in', () => {
    expect(next(after(
      friendsKnown.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}}),
      friendsKnown.heard({friend: 'iris_mori', lastPlayed: {type: 'played', at: 1}})
    ))).toBe('nobody');
  });

  test('should be nobody after Lichess was busy or silent', () => {
    expect(next(after(friendsKnown.stoppedAsking({why: 'busy'})))).toBe('nobody');
  });

  test('should be the first on show again once the list is asked for again', () => {
    expect(next(after(friendsKnown.stoppedAsking({why: 'busy'}), friendsKnown.asked()))).toBe('marco_egret');
  });
});

describe('what is known of the players someone follows', () => {
  test('should be forgotten for the next player', () => {
    const known = friendsKnown.about(
      after(friendsKnown.heard({friend: 'marco_egret', lastPlayed: {type: 'never'}})), 'Grace'
    );

    expect(next(known)).toBe('marco_egret');
  });
});

describe('an answer to a follow', () => {
  test('should change nothing once someone else is signed in', () => {
    const theirs = after(friendsKnown.listed({listed: {friends: shown, isWhole: true}}));

    expect(friendsKnown.reduce(theirs, friendsKnown.told('Grace', friendsKnown.followed({name: 'sol_reyes'}))))
      .toBe(theirs);
  });
});

describe('what the player types in the search', () => {
  const typedOver = after(
    friendsKnown.typed({text: 'iris'}), friendsKnown.searchWritten({search: 'iris'}),
    friendsKnown.typed({text: 'iris_'})
  );

  test('should be kept when the address brings the search written from it', () => {
    expect(friendsKnown.reduce(
      typedOver, friendsKnown.told('Ryan_D', friendsKnown.addressChanged({visit: 'next', written: 'iris'}))
    )
      .searchField.unwritten).toBe('iris_');
  });

  test('should go when the address brings another search', () => {
    expect(friendsKnown.reduce(
      typedOver, friendsKnown.told('Ryan_D', friendsKnown.addressChanged({visit: 'back', written: ''}))
    )
      .searchField.unwritten).toBeUndefined();
  });
});
