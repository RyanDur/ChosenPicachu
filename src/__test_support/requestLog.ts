import {maybe} from '@ryandur/sand';
import {onTestFinished} from 'vitest';
import {server} from './server';

type RequestReader = (request: URL) => string | null;

const notedOn = (moment: 'request:start' | 'response:mocked') => (picked: RequestReader): readonly string[] => {
  const notes: string[] = [];
  const note = ({request}: {request: Request}): void => {
    maybe(picked(new URL(request.url))).map(pick => notes.push(pick));
  };
  server.events.on(moment, note);
  onTestFinished(() => {
    server.events.removeListener(moment, note);
  });
  return notes;
};

export const requestLog = {
  asked: notedOn('request:start'),
  answered: notedOn('response:mocked')
};
