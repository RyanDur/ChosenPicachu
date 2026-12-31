import type {Requests, RequestTimeouts} from './requestQueue';

export type LichessRequest = {
  readonly lichessRequests: Requests;
  readonly timeouts: RequestTimeouts;
  readonly lichess: string;
};

export type PlayerRequest = LichessRequest & {readonly token: string};

export type GameRequest = PlayerRequest & {readonly id: string};

export type ChallengeRequest = PlayerRequest & {readonly id: string};
