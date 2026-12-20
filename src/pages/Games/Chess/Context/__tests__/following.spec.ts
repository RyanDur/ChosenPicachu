import {GameNews} from '../../lichess';
import {following} from '../following';
import {saying} from '../saying';

const here = {id: 'Xe0KZgVJ', player: 'Ryan_D'};

const elsewhere = {id: 'iet0Heir', player: 'Ryan_D'};

const chat: GameNews = {type: 'chat', lines: [{by: 'opponent', text: 'hi'}]};

const position: GameNews = {type: 'position', side: 'white', opponent: {type: 'person', name: 'iris_mori'}, moves: []};

const heard = (...news: readonly GameNews[]) =>
  news.reduce((held, told) => following.reduce(held, following.told(here, told)), following.initial);

describe('what is said in a followed game', () => {
  test('should be held with the game', () => {
    expect(heard(chat).chat).toEqual({lines: [{by: 'opponent', text: 'hi'}]});
  });

  test('should say why earlier lines may be missing', () => {
    expect(heard({...chat, missing: 'busy'}).chat?.missing).toBe('busy');
  });

  test('should stay when a move is played', () => {
    expect(heard(chat, position).chat).toEqual({lines: [{by: 'opponent', text: 'hi'}]});
  });

  test('should stay when the game falls behind', () => {
    expect(heard(chat, {type: 'behind', why: 'silent'}).chat).toEqual({lines: [{by: 'opponent', text: 'hi'}]});
  });

  test('should not be shown with another game', () => {
    expect(following.heardAbout(heard(chat), elsewhere).chat).toBeUndefined();
  });

  test('should go with the sign-in', () => {
    expect(heard(chat, {type: 'signInEnded'}).chat).toBeUndefined();
  });
});

describe('a line the player says in a followed game', () => {
  const line = saying.lineAfter([], 'good luck');

  const sent = following.reduce(heard(chat), following.lineSent(here, line));

  const answered = following.reduce(sent, following.lineTaken(here, line));

  const isOut = (held: typeof sent): boolean => saying.isOut(held.saying);

  test('should be out until it is in the chat', () => {
    const back = following.reduce(answered, following.told(here, {type: 'chat', lines: [{by: 'player', text: 'good luck'}]}));

    expect(isOut(answered)).toBe(true);
    expect(isOut(back)).toBe(false);
  });

  test('should say why Lichess did not take it', () => {
    const refused = following.reduce(sent, following.lineNotTaken(here, line, 'busy'));

    expect(saying.whyNot(refused.saying).orNull()).toBe('busy');
  });

  test('should be unheard when the wait for it runs out', () => {
    const unheard = following.reduce(answered, following.lineUnheard(here));

    expect(saying.whyNot(unheard.saying).orNull()).toBe('unheard');
  });

  test('should stay out when a move is played', () => {
    expect(isOut(following.reduce(answered, following.told(here, position)))).toBe(true);
  });

  test('should not be out in another game', () => {
    expect(isOut(following.heardAbout(answered, elsewhere))).toBe(false);
  });

  test('should change nothing in the game opened since, when its answer comes late', () => {
    const opened = following.reduce(sent, following.told(elsewhere, position));

    expect(following.reduce(opened, following.lineNotTaken(here, line, 'silent'))).toBe(opened);
  });
});
