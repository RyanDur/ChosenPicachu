import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {chessGame} from '../../__test_support/chessGame';
import {movesCard} from '../../MovesCard/__test_support/movesCard';

const offersIn = (place: HTMLElement): HTMLElement[] =>
  within(place).queryAllByRole('alert').filter(({textContent}) => textContent?.includes('offers a draw'));

const offersOnCard = async (): Promise<HTMLElement[]> => offersIn(await movesCard.found());

const offersUnderBoard = async (): Promise<HTMLElement[]> => {
  const card = await movesCard.found();
  return offersIn(await chessGame.gameFound()).filter(offer => not(card.contains(offer)));
};

const saidOnCard = async (): Promise<(string | null)[]> =>
  (await offersOnCard()).map(({textContent}) => textContent);

const saidUnderBoard = async (): Promise<(string | null)[]> =>
  (await offersUnderBoard()).map(({textContent}) => textContent);

const answers = async (answer: 'Accept' | 'Decline'): Promise<void> =>
  userEvent.click(await within(await movesCard.found()).findByRole('button', {name: answer}));

const answersUnderBoard = async (answer: 'Accept' | 'Decline'): Promise<void> => {
  const card = await movesCard.found();
  const offered = (await screen.findAllByRole('button', {name: answer})).filter(button => not(card.contains(button)));
  await userEvent.click(offered[0]);
};

export const drawOffer = {
  saidOnCard,
  saidUnderBoard,
  answersUnderBoard,
  accepts: (): Promise<void> => answers('Accept'),
  declines: (): Promise<void> => answers('Decline')
};
