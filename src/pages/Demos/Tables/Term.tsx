import {FC, PropsWithChildren, ReactNode} from 'react';
import {DefinedTerm} from '@pages/Demos/tutorial/DefinedTerm';

export type Word =
  | 'store' | 'slice' | 'action' | 'reducer' | 'read' | 'middleware'
  | 'provider' | 'hook' | 'effect';

const definitions: Record<Word, ReactNode> = {
  store: 'one object that holds the state. You read the state from it, send it an action with dispatch to change it, and subscribe to be told when it has changed',
  slice: 'a reducer together with the state it starts from. A store holds one slice. When the state has several parts, the slice’s reduce hands each part to its own reducer',
  action: 'a plain record of something that happened: a type that names it, and the facts about it. dispatch passes it to the reducer',
  reducer: 'the function that takes the state as it was and an action, and returns the state as it now is. It never changes the old state',
  read: 'a named function that takes the state and returns one answer from it. Its name says what is being asked. Redux and stores like it call this a selector.',
  middleware: 'code that sits between dispatch and the reducer. It sees every action first, passes it on or not, and can dispatch actions of its own',
  provider: 'a React component that makes one value, here the store’s state and its dispatch, available to every component inside it',
  hook: 'a function, named use and something, that a React component calls to get state or behavior from React',
  effect: 'code React runs after it has updated the page'
};

export const Term: FC<PropsWithChildren<{word: Word}>> = ({word, children}) =>
  <DefinedTerm term={word} definition={definitions[word]}>{children ?? word}</DefinedTerm>;
