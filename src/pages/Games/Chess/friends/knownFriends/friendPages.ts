export type FriendPage<Friend> = {
  readonly shown: readonly Friend[];
  readonly page: number;
  readonly last: number;
  readonly numbers: readonly number[];
  readonly said: string;
};

type FriendList<Friend> = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

const friendsToAPage = 8;

const numbersShown = 3;

const numbersAround = (page: number, last: number): readonly number[] => {
  const first = Math.max(1, Math.min(page - 1, last - numbersShown + 1));
  return Array.from({length: Math.min(last, numbersShown)}, (_, at) => first + at);
};

const opened = <Friend>(
  {friends, isWhole}: FriendList<Friend>, asked: number, whichSaid = ''
): FriendPage<Friend> => {
  const last = Math.max(1, Math.ceil(friends.length / friendsToAPage));
  const page = Math.min(last, Math.max(1, asked));
  const before = (page - 1) * friendsToAPage;
  const shown = friends.slice(before, before + friendsToAPage);
  const showing = `Showing ${before + 1} to ${before + shown.length}`;
  return {
    shown,
    page,
    last,
    numbers: numbersAround(page, last),
    said: `${showing}${isWhole ? ` of ${friends.length}` : ''}${whichSaid}.`
  };
};

export const friendPages = {opened};
