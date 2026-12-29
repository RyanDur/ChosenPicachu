import {FC, Fragment} from 'react';

type Props = {
  sign: string;
  words: string;
};

export const BreakableWords: FC<Props> = ({sign, words}) =>
  words.split(sign).map((run, place) =>
    <Fragment key={place}>{place > 0 && <>{sign}<wbr/></>}{run}</Fragment>);
