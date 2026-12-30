import {waitFor} from '@testing-library/react';
import {http, HttpResponse, PathParams} from 'msw';
import {server} from '@__test_support/server';

type SentForm = {readonly params: PathParams; readonly form: string};

const holds = (address: string, heardIn: (sent: SentForm) => string) => {
  const sent: string[] = [];
  const forms: string[] = [];
  const answers: ((answer: Response) => void)[] = [];
  server.use(http.post(address, async ({params, request}) => {
    const form = await request.text();
    forms.push(form);
    sent.push(heardIn({params, form}));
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

const at = (address: string, named: string) => holds(address, ({params}) => String(params[named]));

const toFormsAt = (address: string, field: string) =>
  holds(address, ({form}) => String(new URLSearchParams(form).get(field)));

export const heldAnswers = {at, toFormsAt};
