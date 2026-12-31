import {screen, waitFor, within} from '@testing-library/react';
import {roleText} from '@__test_support/roleText';
import {not} from '@ryandur/sand';
import {sentChallenges} from '@components/lichess/__test_support';
import {chessClub} from '../../../ChessClub/__test_support/chessClub';

const found = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Waiting for you'});

const names = async (): Promise<(string | null)[]> =>
  within(await found()).getAllByRole('heading', {level: 4}).map(({textContent}) => textContent);

const areNone = (): boolean => not(screen.queryByRole('region', {name: 'Waiting for you'}));

const gamesTab = (name: string): Promise<HTMLElement> =>
  within(screen.getByRole('navigation', {name: 'Chess club'})).findByRole('link', {name});

const announces = async (words: string): Promise<HTMLElement> =>
  roleText.find(await chessClub.found(), 'status', words);

const says = async (words: string): Promise<HTMLElement> =>
  roleText.find(await chessClub.found(), 'paragraph', words);

const saysIfAny = async (words: string): Promise<HTMLElement | null> =>
  roleText.ifAny(await chessClub.found(), words);

const arrival = (words: string): Promise<HTMLElement> => screen.findByText(words);

const arrivalIfAny = (words: string): HTMLElement | null => screen.queryByText(words);

type Stream = {readonly sends: (line: ReturnType<typeof sentChallenges.waiting>) => void};

const startsBeforeNextArrival = async (stream: Stream): Promise<void> => {
  stream.sends(sentChallenges.gameStarts('Xe0KZgVJ'));
  await waitFor(() => expect(areNone()).toBe(true));
  stream.sends(sentChallenges.waiting({id: 'bbbbbbbb', from: 'iris_mori'}));
  expect(await names()).toEqual(['iris_mori challenges you']);
};

export const waitingChallengeList = {
  found, names, areNone, gamesTab, says, saysIfAny, announces, arrival, arrivalIfAny, startsBeforeNextArrival
};
