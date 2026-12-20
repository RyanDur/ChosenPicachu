import {GameNews} from '../../lichess';
import {following} from '../following';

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
