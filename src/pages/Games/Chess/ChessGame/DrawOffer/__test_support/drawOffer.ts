import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {chessGame} from '../../__test_support/chessGame';

const offersIn = (place: HTMLElement): HTMLElement[] =>
  within(place).queryAllByRole('alert').filter(({textContent}) => textContent?.includes('offers a draw'));

const onTheCard = async (): Promise<HTMLElement[]> => offersIn(await chessGame.movesCard());

const underTheBoard = async (): Promise<HTMLElement[]> => {
  const card = await chessGame.movesCard();
  return offersIn(await chessGame.gameFound()).filter(offer => not(card.contains(offer)));
};

const saidOnTheCard = async (): Promise<(string | null)[]> =>
  (await onTheCard()).map(({textContent}) => textContent);

const saidUnderTheBoard = async (): Promise<(string | null)[]> =>
  (await underTheBoard()).map(({textContent}) => textContent);

const answers = async (answer: 'Accept' | 'Decline'): Promise<void> =>
  userEvent.click(await within(await chessGame.movesCard()).findByRole('button', {name: answer}));

const answersUnderTheBoard = async (answer: 'Accept' | 'Decline'): Promise<void> => {
  const card = await chessGame.movesCard();
  const offered = (await screen.findAllByRole('button', {name: answer})).filter(button => not(card.contains(button)));
  await userEvent.click(offered[0]);
};

export const drawOffer = {
  saidOnTheCard,
  saidUnderTheBoard,
  answersUnderTheBoard,
  accepts: (): Promise<void> => answers('Accept'),
  declines: (): Promise<void> => answers('Decline')
};
