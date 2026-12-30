import type {Friend, FriendList} from '@components/lichess/otherPlayers';

export type FriendPage = {
  readonly shown: readonly Friend[];
  readonly page: number;
  readonly last: number;
  readonly numbers: readonly number[];
  readonly said: string;
};

const friendsPerPage = 8;

const numbersShown = 3;

const numbersAround = (page: number, last: number): readonly number[] => {
  const first = Math.max(1, Math.min(page - 1, last - numbersShown + 1));
  return Array.from({length: Math.min(last, numbersShown)}, (_, at) => first + at);
};

const opened = ({friends, isWhole}: FriendList, asked: number, matchPhrase = ''): FriendPage => {
  const last = Math.max(1, Math.ceil(friends.length / friendsPerPage));
  const page = Math.min(last, Math.max(1, asked));
  const before = (page - 1) * friendsPerPage;
  const shown = friends.slice(before, before + friendsPerPage);
  const showing = `Showing ${before + 1} to ${before + shown.length}`;
  return {
    shown,
    page,
    last,
    numbers: numbersAround(page, last),
    said: `${showing}${isWhole ? ` of ${friends.length}` : ''}${matchPhrase}.`
  };
};

export const friendPages = {opened};
