import {ActionDispatch, createContext} from 'react';
import {GameCopy, GameCopyChange, gameCopies} from './gameCopies';

type HeldGameCopy = {
  readonly gameCopy: GameCopy;
  readonly dispatch: ActionDispatch<[GameCopyChange]>;
};

export const GameCopyContext = createContext<HeldGameCopy>({gameCopy: gameCopies.initial(), dispatch: () => undefined});
