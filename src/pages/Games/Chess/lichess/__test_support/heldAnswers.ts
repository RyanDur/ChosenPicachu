import {waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';

const at = (address: string, named: string) => {
  const sent: string[] = [];
  const forms: string[] = [];
  const answers: ((answer: Response) => void)[] = [];
  server.use(http.post(address, async ({params, request}) => {
    forms.push(await request.text());
    sent.push(String(params[named]));
    return new Promise<Response>(resolve => answers.push(resolve));
  }));
  const answered = async (answer: Response): Promise<void> => {
    await waitFor(() => expect(answers).not.toHaveLength(0));
    answers.splice(0).forEach(hear => hear(answer));
  };
  return {
    sent,
    forms,
    sentInAll: (count: number): Promise<readonly string[]> => waitFor(() => {
      expect(sent).toHaveLength(count);
      return sent;
    }),
    takes: (): Promise<void> => answered(HttpResponse.json({ok: true})),
    refuses: (status = 400): Promise<void> => answered(HttpResponse.json({error: 'no'}, {status})),
    goesSilent: (): Promise<void> => answered(HttpResponse.error())
  };
};

export const heldAnswers = {at};
