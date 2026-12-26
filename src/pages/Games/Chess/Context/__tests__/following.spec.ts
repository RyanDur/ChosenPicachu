import {GameNews} from '../../lichess';
import {following} from '../following';
import {saying} from '../saying';

const here = {id: 'Xe0KZgVJ', player: 'Ryan_D'};

const elsewhere = {id: 'iet0Heir', player: 'Ryan_D'};

const hi = {by: 'opponent', text: 'hi', learned: 0} as const;

const chat: GameNews = {type: 'chat', lines: [hi]};

const position: GameNews = {type: 'position', side: 'white', opponent: {type: 'person', name: 'iris_mori'}, moves: []};

const heard = (...news: readonly GameNews[]) =>
  news.reduce((held, told) => following.reduce(held, following.told({asked: here, news: told})), following.initial);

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
    expect(heard(chat, {type: 'behind', why: 'silent'}).chat).toEqual({lines: [hi]});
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
    expect(following.heardAbout(heard(chat), elsewhere).chat).toBeUndefined();
  });

  test('should go with the sign-in', () => {
    expect(heard(chat, {type: 'signInEnded'}).chat).toBeUndefined();
  });
});

describe('a line the player says in a followed game', () => {
  const line = saying.lineAfter({lines: []}, 'good luck');

  const awayFromTheEnd = following.reduce(heard(chat), following.logMoved({asked: here, atItsEnd: false}));

  const sent = following.reduce(awayFromTheEnd, following.lineSent({asked: here, line}));

  const answered = following.reduce(sent, following.lineTaken({asked: here, line}));

  const isOut = (held: typeof sent): boolean => saying.isOut(held.saying);

  test('should be out until it is in the chat', () => {
    const back = following.reduce(answered, following.told({asked: here, news: {type: 'chat', lines: [{by: 'player', text: 'good luck', learned: 1}]}}));

    expect(isOut(answered)).toBe(true);
    expect(isOut(back)).toBe(false);
  });

  test('should say why Lichess did not take it', () => {
    const refused = following.reduce(sent, following.lineNotTaken({asked: here, line, why: 'busy'}));

    expect(saying.whyNot(refused.saying).orNull()).toBe('busy');
  });

  test('should be unheard when the wait for it runs out', () => {
    const unheard = following.reduce(answered, following.lineUnheard({asked: here}));

    expect(saying.whyNot(unheard.saying).orNull()).toBe('unheard');
  });

  test('should no longer be followed by the log once the game falls behind, when no wait for it can run out', () => {
    const behind = following.reduce(answered, following.told({asked: here, news: {type: 'behind', why: 'silent'}}));

    expect(saying.logFollowsTheLine(behind.saying)).toBe(false);
  });

  test('should stay out when a move is played', () => {
    expect(isOut(following.reduce(answered, following.told({asked: here, news: position})))).toBe(true);
  });

  test('should not be out in another game', () => {
    expect(isOut(following.heardAbout(answered, elsewhere))).toBe(false);
  });

  test('should change nothing in the game opened since, when its answer comes late', () => {
    const opened = following.reduce(sent, following.told({asked: elsewhere, news: position}));

    expect(following.reduce(opened, following.lineNotTaken({asked: here, line, why: 'silent'}))).toBe(opened);
  });
});
