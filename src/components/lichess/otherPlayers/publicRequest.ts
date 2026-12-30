import {Requests} from '../requestQueue';

export type PublicRequest = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly leaving: AbortSignal;
};
