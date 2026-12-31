import {screen, waitFor, within} from '@testing-library/react';
import {maybe, not} from '@ryandur/sand';
import {roleText} from '@__test_support/roleText';
import {chessBoard} from '../ChessBoard/__test_support/chessBoard';
import {movesCard} from '../MovesCard/__test_support/movesCard';

const found = (): Promise<HTMLElement> => screen.findByRole('region', {name: /^A game of chess/});

const isOutsideChat = (status: HTMLElement): boolean =>
  not(maybe(screen.queryByRole('region', {name: 'Chat'})).map(chat => chat.contains(status)).orElse(false));

const heard = async (): Promise<string | null> =>
  maybe(within(await found()).getAllByRole('status').find(isOutsideChat)).map(said => said.textContent).orElse(null);

const saidWhenFirstShown = (words: string): Promise<HTMLElement | null> => waitFor(() => {
  chessBoard.shown();
  return maybe(screen.queryAllByRole('paragraph').find(({textContent}) => textContent === words)).orNull();
});

const whitePlays = async (): Promise<void> => {
  await chessBoard.press('e2');
  await chessBoard.press('e4');
};

const givesMateAsBlack = async (): Promise<void> => {
  await chessBoard.press('f2');
  await chessBoard.press('f3');
  await chessBoard.press('e7');
  await chessBoard.press('e5');
  await chessBoard.press('g2');
  await chessBoard.press('g4');
  await chessBoard.press('d8');
  await chessBoard.press('h4');
};

const said = (words: string): Promise<HTMLElement> => roleText.find(document.body, 'paragraph', words);

const saidIfAny = (words: string): HTMLElement | null => roleText.ifAny(document.body, words);

const noMoreRoom = /This browser has no more room/;

const noMoreRoomSaid = (): Promise<HTMLElement> => roleText.find(document.body, 'paragraph', noMoreRoom);

const noMoreRoomSaidIfAny = (): HTMLElement | null => roleText.ifAny(document.body, noMoreRoom);

const bringPawnToLastRow = (): Promise<void> => chessBoard.pressInTurn(
  'a2', 'a4', 'b7', 'b5', 'a4', 'b5', 'a7', 'a6', 'b5', 'a6', 'c8', 'b7', 'a6', 'b7', 'b8', 'c6', 'b7', 'b8'
);

const makeRoomToCastle = (): Promise<void> =>
  chessBoard.pressInTurn('e2', 'e4', 'e7', 'e5', 'g1', 'f3', 'b8', 'c6', 'f1', 'c4', 'f8', 'c5');

const bringPositionUpThreeTimes = (): Promise<void> => chessBoard.pressInTurn(
  'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'
);

const saidUnderBoard = async (): Promise<(string | null)[]> => {
  const board = await chessBoard.found();
  const card = await movesCard.found();
  return within(await found()).getAllByRole('paragraph')
    .filter(said => not(board.contains(said) || card.contains(said)))
    .map(said => said.textContent);
};

export const chessGame = {
  found, whitePlays, givesMateAsBlack, heard, saidWhenFirstShown, said, saidIfAny, noMoreRoomSaid, noMoreRoomSaidIfAny,
  bringPawnToLastRow, makeRoomToCastle, bringPositionUpThreeTimes, saidUnderBoard
};
