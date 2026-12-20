export type FriendPage<Friend> = {
  readonly shown: readonly Friend[];
  readonly page: number;
  readonly pages: readonly number[];
  readonly said: string;
};

type Listed<Friend> = {readonly friends: readonly Friend[]; readonly isWhole: boolean};

const friendsToAPage = 8;

const opened = <Friend>({friends, isWhole}: Listed<Friend>, asked: number): FriendPage<Friend> => {
  const last = Math.max(1, Math.ceil(friends.length / friendsToAPage));
  const page = Math.min(last, Math.max(1, asked));
  const before = (page - 1) * friendsToAPage;
  const shown = friends.slice(before, before + friendsToAPage);
  const showing = `Showing ${before + 1} to ${before + shown.length}`;
  return {
    shown,
    page,
    pages: Array.from({length: last}, (_, at) => at + 1),
    said: isWhole ? `${showing} of ${friends.length}.` : `${showing}.`
  };
};

export const friendPages = {opened};
