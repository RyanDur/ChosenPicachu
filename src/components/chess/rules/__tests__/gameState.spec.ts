import {Move} from '../../move';
import {Board} from '../../pieces';
import {arbiter, OutsideRuling} from '../arbiter';
import {Ending} from '../ending';
import {gameState} from '../gameState';
import {placement} from '../placement';
import {Standing} from '../standing';

const start: Standing = {placed: placement.starting, moves: [], turn: 'white'};

const cornered: Board = new Map([
  ['h8', {side: 'black', kind: 'king'}], ['g7', {side: 'white', kind: 'queen'}], ['f6', {side: 'white', kind: 'king'}]
]);
const checkmate: Standing = {placed: cornered, moves: [], turn: 'black'};

const knightsOutAndBack: readonly Move[] =
  [{from: 'g1', to: 'f3'}, {from: 'g8', to: 'f6'}, {from: 'f3', to: 'g1'}, {from: 'f6', to: 'g8'}];

const endingOf = (standing: Standing, ruling: OutsideRuling = {}): Ending | null =>
  gameState.endingIn(arbiter.stateOf(standing, ruling)).orNull();

const canClaimDrawAfter = (moves: readonly Move[]): boolean =>
  gameState.canClaimDraw(arbiter.stateOf({...start, moves}, {}));

describe('how a game stands', () => {
  test('should be in play while the board has a move and nobody has settled it', () => {
    expect(arbiter.stateOf(start, {}).type).toBe('inPlay');
  });

  test('should have ended as the board ends it', () => {
    expect(endingOf(checkmate)).toEqual({type: 'checkmated', side: 'black'});
  });

  test('should have ended as it was settled away from the board', () => {
    expect(endingOf(start, {ending: {type: 'resigned', side: 'white'}})).toEqual({type: 'resigned', side: 'white'});
  });

  test('should keep the ending it was given on a board that ends the game too', () => {
    expect(endingOf(checkmate, {ending: {type: 'drawn'}})).toEqual({type: 'drawn'});
  });

  test('should be in play on a board in checkmate until the server that decides has ended the game', () => {
    expect(arbiter.stateOf(checkmate, {decider: 'server'}).type).toBe('inPlay');
  });

  test('should have ended once the server says so', () => {
    expect(endingOf(start, {decider: 'server', ending: {type: 'calledOff'}})).toEqual({type: 'calledOff'});
  });
});

describe('claiming a draw', () => {
  test('should not be open the second time a position comes up', () => {
    expect(canClaimDrawAfter(knightsOutAndBack)).toBe(false);
  });

  test('should be open the third time', () => {
    expect(canClaimDrawAfter([...knightsOutAndBack, ...knightsOutAndBack])).toBe(true);
  });
});
