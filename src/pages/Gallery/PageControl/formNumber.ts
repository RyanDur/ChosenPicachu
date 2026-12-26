import {Maybe, maybe, not, nothing} from '@ryandur/sand';

export const formNumber = {
  read: (sent: FormData, name: string): Maybe<number> => maybe(sent.get(name))
    .mBind(typed => typeof typed === 'string' ? maybe(typed, text => text.trim() !== '') : nothing())
    .map(Number).mBind(number => maybe(number, read => not(Number.isNaN(read))))
};
