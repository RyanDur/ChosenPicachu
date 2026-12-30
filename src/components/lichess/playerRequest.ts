import {Requests} from './requestQueue';

export type PlayerRequest = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
};
