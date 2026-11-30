import {FC, Fragment} from 'react';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';

const whatLeavesOne = 'An add, a removal and a move with the arrow keys each leave one. A drag leaves none.';

// React Router numbers the entries it writes in this visit as state.idx; history.length counts earlier pages too
const earlierAddressesIn = (state: unknown): Maybe<number> =>
  state instanceof Object && 'idx' in state && typeof state.idx === 'number' ? some(state.idx) : nothing();

const sentenceFor = (earlier: number): string => {
  switch (earlier) {
    case 0:
      return 'no earlier address yet. Change the desk, then press Back.';
    case 1:
      return `1 earlier address to go back to. ${whatLeavesOne}`;
    default:
      return `${earlier} earlier addresses to go back to. ${whatLeavesOne}`;
  }
};

export const BackLine: FC = () => {
  const {history} = useEnvironment();
  const hydrated = useHydrated();
  const earlier: Maybe<number> = hydrated ? maybe(history).mBind(({state}) => earlierAddressesIn(state)) : nothing();
  return earlier.map(count => <Fragment key={count}>
    <dt className="desk-term bold">Back:</dt> <dd className="desk-says">{sentenceFor(count)}</dd>
  </Fragment>).orNull();
};
