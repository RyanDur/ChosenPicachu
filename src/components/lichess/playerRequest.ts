import {Requests} from './requestQueue';

export type PlayerRequest = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
};

export type GameRequest = PlayerRequest & {readonly id: string};

export type ChallengeRequest = PlayerRequest & {readonly id: string};
