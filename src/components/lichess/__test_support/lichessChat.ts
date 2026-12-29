import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';

type Line = {readonly user: string; readonly text: string};

const line = (user: string, text: string): Line => ({user, text});

const said = (username: string, text: string, room = 'player') => ({type: 'chatLine', room, username, text});

const askedAt = (lichess: string) => {
  const tokens: (string | null)[] = [];
  const waiting: ((answer: Response) => void)[] = [];
  server.use(http.get(`${lichess}/api/board/game/:id/chat`, ({request}) => {
    tokens.push(request.headers.get('authorization'));
    return new Promise<Response>(resolve => waiting.push(resolve));
  }));
  const answered = async (time: number, answer: Response): Promise<void> => {
    await waitFor(() => expect(waiting.length).toBeGreaterThanOrEqual(time));
    waiting[time - 1](answer);
  };
  return {
    tokens,
    answers: (time: number, lines: readonly Line[]): Promise<void> => answered(time, HttpResponse.json(lines)),
    answersOddly: (time: number): Promise<void> => answered(time, HttpResponse.json({chat: 'none'})),
    answersWithAPage: (time: number): Promise<void> => answered(time, HttpResponse.html('<h1>Lichess</h1>')),
    refuses: (time: number, status: number): Promise<void> =>
      answered(time, HttpResponse.json({error: 'no'}, {status})),
    goesSilent: (time: number): Promise<void> => answered(time, HttpResponse.error())
  };
};

export const lichessChat = {line, said, askedAt};
