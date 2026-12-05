import {FC, PropsWithChildren, ReactNode} from 'react';
import {Defined} from '@pages/Demos/Recipe';

export type Word = 'crossing';

const definitions: Record<Word, ReactNode> = {
  crossing: 'the moment the carried card passes far enough over a neighbor to trade places'
};

export const Term: FC<PropsWithChildren<{word: Word}>> = ({word, children}) =>
  <Defined term={word} definition={definitions[word]}>{children ?? word}</Defined>;
