import {GameNews} from '@components/lichess/followedGame';
import {followedGameState} from '../followedGameState';
import {chatComposer} from '../chatComposer';

const here = {id: 'Xe0KZgVJ', player: 'Ryan_D'};

const elsewhere = {id: 'iet0Heir', player: 'Ryan_D'};

const hi = {by: 'opponent', text: 'hi', orderLearned: 0} as const;

const chat: GameNews = {type: 'chat', lines: [hi]};

const position: GameNews = {type: 'position', side: 'white', opponent: {type: 'person', name: 'iris_mori'}, moves: []};

const heard = (...news: readonly GameNews[]) =>
  news.reduce(
    (held, told) => followedGameState.reduce(held, followedGameState.told({asked: here, news: told})),
    followedGameState.initial
  );

describe('what is said in a followed game', () => {
  test('should be held with the game', () => {
    expect(heard(chat).chat).toEqual({lines: [hi]});
  });

  test('should say why earlier lines may be missing', () => {
    expect(heard({...chat, missing: 'busy'}).chat?.missing).toBe('busy');
  });

  test('should stay when a move is played', () => {
    expect(heard(chat, position).chat).toEqual({lines: [hi]});
  });

  test('should stay when the game falls behind', () => {
    expect(heard(chat, {type: 'fellBehind', why: 'silent'}).chat).toEqual({lines: [hi]});
  });

  test('should be awaited when it is asked for again', () => {
    expect(heard(chat, {type: 'chatAskedFor'}).chat).toEqual({lines: [hi], isAwaited: true});
  });

  test('should be awaited once this tab takes the game over', () => {
    expect(heard(chat, {type: 'followedBy', tab: 'this'}).chat).toEqual({lines: [hi], isAwaited: true});
  });

  test('should not be there yet when this tab is the first to follow the game', () => {
    expect(heard({type: 'followedBy', tab: 'this'}).chat).toBeUndefined();
  });

  test('should go when Lichess withholds it', () => {
    expect(heard(chat, {type: 'chatWithheld'}).chat).toBeUndefined();
  });

  test('should not be shown with another game', () => {
    expect(followedGameState.heardAbout(heard(chat), elsewhere).chat).toBeUndefined();
  });

  test('should go with the sign-in', () => {
    expect(heard(chat, {type: 'signInEnded'}).chat).toBeUndefined();
  });
});

describe('a line the player says in a followed game', () => {
  const line = chatComposer.lineAfter({lines: []}, 'good luck');

  const sent = followedGameState.reduce(heard(chat), followedGameState.lineSent({asked: here, line}));

  const answered = followedGameState.reduce(sent, followedGameState.lineTaken({asked: here, line}));

  const isOut = (held: typeof sent): boolean => chatComposer.isOut(held.composer);

  test('should be out until it is in the chat', () => {
    const back = followedGameState.reduce(answered, followedGameState.told({asked: here, news: {type: 'chat', lines: [{by: 'player', text: 'good luck', orderLearned: 1}]}}));

    expect(isOut(answered)).toBe(true);
    expect(isOut(back)).toBe(false);
  });

  test('should say why Lichess did not take it', () => {
    const refused = followedGameState.reduce(sent, followedGameState.lineNotTaken({asked: here, line, why: 'busy'}));

    expect(chatComposer.unsaidReason(refused.composer).orNull()).toBe('busy');
  });

  test('should be unheard when the wait for it runs out', () => {
    const unheard = followedGameState.reduce(answered, followedGameState.lineUnheard({asked: here}));

    expect(chatComposer.unsaidReason(unheard.composer).orNull()).toBe('unheard');
  });

  test('should stay out when a move is played', () => {
    expect(isOut(followedGameState.reduce(answered, followedGameState.told({asked: here, news: position})))).toBe(true);
  });

  test('should not be out in another game', () => {
    expect(isOut(followedGameState.heardAbout(answered, elsewhere))).toBe(false);
  });

  test('should change nothing in the game opened since, when its answer comes late', () => {
    const opened = followedGameState.reduce(sent, followedGameState.told({asked: elsewhere, news: position}));

    expect(followedGameState.reduce(opened, followedGameState.lineNotTaken({asked: here, line, why: 'silent'}))).toBe(opened);
  });
});
