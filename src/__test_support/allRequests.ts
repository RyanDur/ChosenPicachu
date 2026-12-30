import {http, HttpResponse} from 'msw';
import {server} from './server';

export const allRequests = {
  answerWith: (body: string, status = 200): void =>
    server.use(http.all('*', () => new HttpResponse(body, {status}))),
  failToConnect: (): void =>
    server.use(http.all('*', () => HttpResponse.error()))
};
