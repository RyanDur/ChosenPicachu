import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {http, HttpResponse} from 'msw';
import {environment} from '@transport';
import {server} from '@__test_support/server';
import {lichessGame} from '../lichess/__test_support/lichessGame';

const card = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'New game'});

const choice = async (group: string, words: string): Promise<HTMLElement> =>
  within(within(await card()).getByRole('group', {name: group})).getByRole('radio', {name: words});

const chooses = async (group: string, words: string): Promise<void> => userEvent.click(await choice(group, words));

const start = `${environment.lichessDomain}/api/challenge/ai`;

const lichessStarts = (id: string): Record<string, string>[] => {
  lichessGame.streamsAt(environment.lichessDomain);
  const asked: Record<string, string>[] = [];
  server.use(http.post(start, async ({request}) => {
    asked.push(Object.fromEntries(new URLSearchParams(await request.text())));
    return HttpResponse.json({id, player: 'white'}, {status: 201});
  }));
  return asked;
};

const lichessAnswers = (status: number): string[] => {
  const asked: string[] = [];
  server.use(http.post(start, ({request}) => {
    asked.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status});
  }));
  return asked;
};

const lichessHoldsItsAnswer = () => {
  lichessGame.streamsAt(environment.lichessDomain);
  const heard: ((answer: Response) => void)[] = [];
  const told = new Promise<Response>(resolve => heard.push(resolve));
  const asked: string[] = [];
  server.use(http.post(start, async ({request}) => {
    asked.push(String(request.headers.get('authorization')));
    return await told;
  }));
  return {
    asked,
    refuses: (): void => heard.forEach(hear => hear(new HttpResponse(null, {status: 401}))),
    starts: (id: string): void =>
      heard.forEach(hear => hear(HttpResponse.json({id, player: 'white'}, {status: 201})))
  };
};

const startButton = async (): Promise<HTMLElement> =>
  within(await card()).findByRole('button', {name: 'Start a game'});

const players = 'Players';
const level = 'Computer level';
const color = 'You play';

export const newGame = {
  level: (chosen: string): Promise<HTMLElement> => choice(level, chosen),
  color: (chosen: string): Promise<HTMLElement> => choice(color, chosen),
  forOnePlayer: (): Promise<void> => chooses(players, '1 player'),
  forTwoPlayers: (): Promise<void> => chooses(players, '2 players'),
  atLevel: (chosen: string): Promise<void> => chooses(level, chosen),
  playing: (chosen: string): Promise<void> => chooses(color, chosen),
  says: async (words: string): Promise<HTMLElement> => within(await card()).findByText(words),
  signInToPlay: async (): Promise<HTMLElement> => within(await card()).findByRole('button', {name: 'Sign in to play'}),
  startButton,
  starts: async (): Promise<void> => userEvent.click(await startButton()),
  startsHere: async (): Promise<void> =>
    userEvent.click(await within(await card()).findByRole('link', {name: 'Start a game'})),
  lichessStarts,
  lichessAnswers,
  lichessHoldsItsAnswer,
  lichessIsOutOfReach: (): void => server.use(http.post(start, () => HttpResponse.error()))
};
