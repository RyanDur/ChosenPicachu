import {Move} from '../placement';
import {positions} from '../positions';

const whiteKnightOut: Move = {from: 'g1', to: 'f3'};
const whiteKnightBack: Move = {from: 'f3', to: 'g1'};
const blackKnightOut: Move = {from: 'g8', to: 'f6'};
const blackKnightBack: Move = {from: 'f6', to: 'g8'};

const knightsOutAndBack: readonly Move[] = [whiteKnightOut, blackKnightOut, whiteKnightBack, blackKnightBack];

describe('how many times a position has come up', () => {
  test('should count the start of the game as the first time', () => {
    expect(positions.timesSeen([])).toBe(1);
  });

  test('should count each time the same pieces are back on the same squares', () => {
    expect(positions.timesSeen([...knightsOutAndBack, ...knightsOutAndBack])).toBe(3);
  });

  test('should be once for a position that is new', () => {
    expect(positions.timesSeen([...knightsOutAndBack, ...knightsOutAndBack, {from: 'a2', to: 'a3'}])).toBe(1);
  });

  test('should tell apart the same squares with the other side to move', () => {
    expect(positions.timesSeen([
      {from: 'e2', to: 'e3'}, {from: 'e7', to: 'e6'},
      {from: 'd1', to: 'f3'}, blackKnightOut, {from: 'f3', to: 'e2'}, blackKnightBack, {from: 'e2', to: 'd1'}
    ])).toBe(1);
  });

  test('should tell apart the same squares once the king has moved and can no longer castle', () => {
    expect(positions.timesSeen([
      {from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'},
      {from: 'e1', to: 'e2'}, blackKnightOut, {from: 'e2', to: 'e1'}, blackKnightBack
    ])).toBe(1);
  });

  test('should tell apart the same squares once a rook has moved and its king can no longer castle with it', () => {
    expect(positions.timesSeen([
      {from: 'h2', to: 'h4'}, {from: 'h7', to: 'h5'},
      {from: 'h1', to: 'h2'}, blackKnightOut, {from: 'h2', to: 'h1'}, blackKnightBack
    ])).toBe(1);
  });

  test('should count a rook that moved and came back as the same when its king had already moved', () => {
    expect(positions.timesSeen([
      {from: 'h2', to: 'h4'}, {from: 'h7', to: 'h5'}, {from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'},
      {from: 'e1', to: 'e2'}, {from: 'e8', to: 'e7'},
      {from: 'h1', to: 'h2'}, {from: 'h8', to: 'h7'}, {from: 'h2', to: 'h1'}, {from: 'h7', to: 'h8'}
    ])).toBe(2);
  });

  test('should tell apart the same squares once a pawn can no longer be taken in passing', () => {
    expect(positions.timesSeen([
      {from: 'e2', to: 'e4'}, {from: 'a7', to: 'a6'}, {from: 'e4', to: 'e5'}, {from: 'd7', to: 'd5'},
      ...knightsOutAndBack
    ])).toBe(1);
  });

  test('should count the same when no pawn stood beside the one that moved two squares', () => {
    expect(positions.timesSeen([
      {from: 'e2', to: 'e4'}, blackKnightOut, whiteKnightOut, blackKnightBack, whiteKnightBack
    ])).toBe(2);
  });

  test('should count the same when taking in passing would have left the king attacked', () => {
    expect(positions.timesSeen([
      {from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'd2', to: 'd4'}, {from: 'e5', to: 'd4'},
      {from: 'e4', to: 'e5'}, {from: 'd8', to: 'e7'}, {from: 'a2', to: 'a3'}, {from: 'd7', to: 'd5'},
      ...knightsOutAndBack
    ])).toBe(2);
  });
});
